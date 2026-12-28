const mongoose = require('mongoose');

const User = require('../models/user.model.js');
const Product = require('../models/product.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

const {
    addItemToList,
    updateShoppingListItem,
    setShoppingListItemInCart
} = require('../services/shoppingListItems.service.js');

const {
    refreshSystemSuggestions
} = require('../services/suggestions.service.js');

const {
    saveCheckoutHistory
} = require('../services/checkout.service.js');

async function simulatePurchase({
    userId,
    householdId,
    purchaseDate,
    products
}) {
    // Safety check
    if (
        process.env.MONGODB_DB_NAME !== 'smart_shopping_demo' ||
        mongoose.connection.name !== 'smart_shopping_demo'
    ) {
        throw new Error('Demo database only');
    }

    if (
        !(purchaseDate instanceof Date) ||
        Number.isNaN(purchaseDate.getTime())
    ) {
        throw new Error('Invalid purchase date');
    }

    if (!Array.isArray(products) || products.length === 0) {
        throw new Error('No products selected');
    }

    const productIds = products.map(
        product => String(product.productId)
    );

    if (new Set(productIds).size !== productIds.length) {
        throw new Error('Duplicate products in purchase');
    }

    // Find user and verify permissions
    const user = await User.findById(userId);

    const membership = user?.householdList.find(
        entry => String(entry.householdId) === String(householdId)
    );

    if (membership?.role !== 'admin') {
        throw new Error('An admin user is required');
    }

    // Find active shopping list
    let list = await ShoppingList.findOne({
        householdId,
        type: 'current_week'
    }).lean();

    if (!list) {
        throw new Error('Shopping list not found');
    }

    if (list.items.some(item => item.statuses.at(-1) === 'in_cart')) {
        throw new Error('Shopping cart must be empty before simulation');
    }

    // Retrieve system suggestions
    await refreshSystemSuggestions(
        householdId,
        purchaseDate
    );

    list = await ShoppingList.findById(list._id).lean();

    for (const purchase of products) {

        let item = list.items.find(
            entry =>
                String(entry.productId) === String(purchase.productId)
        );

        const product = await Product.findById(
            purchase.productId
        );

        if (!product) {
            throw new Error('Product not found');
        }

        // Select quantity
        const quantity = purchase.quantity ?? item?.quantity;

        if (!Number.isFinite(quantity) || quantity <= 0) {
            throw new Error('Invalid quantity');
        }

        // Select measurement unit
        const unitName = purchase.unit ?? item?.unit?.name;

        const unit = unitName
            ? product.unit.find(
                option => option.name === unitName && option.value > 0
            )
            : product.unit.find(option => option.value > 0);

        if (!unit) {
            throw new Error('Valid unit not found');
        }

        // Select package size
        let packageSize = null;

        if (purchase.packageSize !== undefined) {
            packageSize = product.packageSizes.find(
                option => option.name === purchase.packageSize
            );

            if (!packageSize || packageSize.value <= 0) {
                throw new Error('Invalid package size');
            }
        }

        // Add product if it is not already in the list
        if (!item) {
            item = await addItemToList({
                listId: list._id,
                userId,
                householdList: user.householdList,
                productId: product._id,
                quantity,
                unit: unit.name,
                notes: ''
            });
        }

        // Prepare item updates
        const changes = {};

        if (item.quantity !== quantity) {
            changes.quantity = quantity;
        }

        if (
            item.unit.name !== unit.name ||
            item.unit.value !== unit.value
        ) {
            changes.unit = {
                name: unit.name,
                value: unit.value
            };
        }

        if (
            packageSize &&
            (
                item.packageSize?.name !== packageSize.name ||
                item.packageSize?.value !== packageSize.value
            )
        ) {
            changes.packageSize = {
                name: packageSize.name,
                value: packageSize.value
            };
        }

        // Approve pending suggestions
        const currentStatus = item.statuses.at(-1);

        if (
            currentStatus === 'system_suggested' ||
            currentStatus === 'user_suggested'
        ) {
            changes.statuses = [
                ...item.statuses,
                'approved'
            ];
        }

        // Apply all required changes
        if (Object.keys(changes).length > 0) {
            item = await updateShoppingListItem({
                listId: list._id,
                itemId: item._id,
                householdId,
                userId,
                membership,
                changes
            });
        }

        // Add product to cart
        await setShoppingListItemInCart({
            listId: list._id,
            itemId: item._id,
            householdId,
            userId,
            inCart: true
        });
    }

    // Complete purchase
    return await saveCheckoutHistory({
        listId: list._id,
        householdId,
        purchaseDate
    });
}

module.exports = { simulatePurchase };