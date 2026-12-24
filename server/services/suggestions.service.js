const PurchaseHistory = require('../models/purchaseHistory.model.js');
const { DateTime } = require('luxon');

const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
const Product = require('../models/product.model.js');
const { AppError } = require('../middleware/error.middleware.js');

async function getRelevantSuggestions(
    householdId,
    currentDate = new Date(),
    session = null
) {
    const today = DateTime.fromJSDate(currentDate, {
        zone: 'Asia/Jerusalem'
    });

    const startOfWeek = today
        .minus({ days: today.weekday % 7 })
        .startOf('day');

    const startOfNextWeek = startOfWeek.plus({ weeks: 1 });

    const suggestions = await PurchaseHistory.find({
        '_id.householdId': householdId,

        dateToPropose: {
            $lt: startOfNextWeek.toJSDate()
        },

        quantityToPropose: {
            $gt: 0
        },

        $or: [
            { lastSuggestionProcessedAt: null },
            {
                lastSuggestionProcessedAt: {
                    $lt: startOfWeek.toJSDate()
                }
            }
        ]
    }).session(session).lean();

    return suggestions;
}

function selectMeasure(options, previousMeasure) {
    const previousOption = options.find(option =>
        option.name === previousMeasure?.name &&
        option.value === previousMeasure?.value
    );

    return previousOption || options[0] || null;
}

function buildSuggestedItem(suggestion, product) {
    if (!product) return null;

    const unit = selectMeasure(
        product.unit || [],
        suggestion.previousUnit
    );

    if (!unit || unit.value <= 0) return null;

    const packageSize =
        suggestion.previousUnit && !suggestion.previousPackageSize
            ? null
            : selectMeasure(
                product.packageSizes || [],
                suggestion.previousPackageSize
            );

    const quantity = Math.ceil(
        suggestion.quantityToPropose /
        (unit.value * (packageSize?.value ?? 1))
    );

    if (!Number.isFinite(quantity) || quantity <= 0) {
        return null;
    }

    return {
        productId: product._id,
        productName: product.productName,
        quantity,
        unit,
        packageSize,
        statuses: ['system_suggested'],
        suggester: null,
        approver: null,
        notes: '',
        viewProduct: []
    };
}

async function refreshSystemSuggestions(
    householdId,
    currentDate = new Date()
) {
    return mongoose.connection.transaction(async (session) => {

        const list = await ShoppingList.findOne({
            householdId,
            type: 'current_week'
        }).session(session).lean();

        if (!list) {
            throw new AppError(
                'Shopping list not found.',
                404,
                'LIST_NOT_FOUND'
            );
        }

        const suggestions = await getRelevantSuggestions(
            householdId,
            currentDate,
            session
        );

        const existingProductIds = new Set(
            list.items.map(item => String(item.productId))
        );

        let addedCount = 0;

        for (const suggestion of suggestions) {
            const productId = suggestion._id.productId;

            if (!existingProductIds.has(String(productId))) {

                const product = await Product.findById(productId)
                    .session(session)
                    .lean();

                const item = buildSuggestedItem(suggestion, product);

                if (!item) continue;

                const result = await ShoppingList.updateOne(
                    {
                        _id: list._id,
                        householdId,
                        type: 'current_week',
                        'items.productId': { $ne: productId }
                    },
                    {
                        $push: { items: item }
                    },
                    { session, runValidators: true }
                );

                if (result.modifiedCount !== 1) {
                    throw new AppError(
                        'Shopping list changed. Try again.',
                        409,
                        'LIST_CHANGED'
                    );
                }

                existingProductIds.add(String(productId));
                addedCount++;
            }

            await PurchaseHistory.updateOne(
                {
                    '_id.productId': productId,
                    '_id.householdId': householdId
                },
                {
                    $set: {
                        lastSuggestionProcessedAt: currentDate
                    }
                },
                { session }
            );
        }

        return { addedCount };
    });
}

module.exports = {getRelevantSuggestions, refreshSystemSuggestions};