const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const { DateTime } = require('luxon');

const connectDatabase = require('../config/database.js');

const { createPurchasePlan } = require('./purchasePlan.js');
const { simulatePurchase } = require('./purchaseSimulator.js');

const {
    refreshSystemSuggestions
} = require('../services/suggestions.service.js');

const User = require('../models/user.model.js');
const Household = require('../models/household.model.js');
const Product = require('../models/product.model.js');
const PurchaseHistory = require('../models/purchaseHistory.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

async function simulatePurchases() {
    // Safety checks
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('Demo database only');
    }

    await connectDatabase();

    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    // Find demo user
    const user = await User.findOne({
        email: 'demo.admin@example.test'
    });

    if (!user) {
        throw new Error('Demo user not found');
    }

    // Find demo household
    const household = await Household.findOne({
        name: 'משפחת לוי',
        users: user._id
    });

    if (!household) {
        throw new Error('Demo household not found');
    }

    // Verify that the simulation has not already started
    const existingHistory = await PurchaseHistory.exists({
        '_id.householdId': household._id
    });

    const list = await ShoppingList.findOne({
        householdId: household._id,
        type: 'current_week'
    });

    if (!list || existingHistory || list.items.length > 0) {
        throw new Error('Demo household is not empty');
    }

    // Generate purchase plan
    const plan = createPurchasePlan(
        household.dateAccountCreated
    );

    // Collect all required product names
    const productNames = [
        ...new Set(
            plan.flatMap(purchase =>
                purchase.products.map(product => product.name)
            )
        )
    ];

    // Load products from the catalog
    const catalog = await Product.find({
        productName: { $in: productNames }
    }).lean();

    const productMap = new Map(
        catalog.map(product => [
            product.productName,
            product
        ])
    );

    // Validate all planned products before starting
    for (const purchase of plan) {

        for (const item of purchase.products) {

            const product = productMap.get(item.name);

            if (!product) {
                throw new Error(
                    `Product not found: ${item.name}`
                );
            }

            if (!product.unit.some(
                unit => unit.name === item.unit && unit.value > 0
            )) {
                throw new Error(
                    `Invalid unit for: ${item.name}`
                );
            }

            if (
                item.packageSize !== undefined &&
                !product.packageSizes.some(
                    size =>
                        size.name === item.packageSize &&
                        size.value > 0
                )
            ) {
                throw new Error(
                    `Invalid package size for: ${item.name}`
                );
            }
        }

        if (purchase.purchaseDate > new Date()) {
            throw new Error('Purchase date is in the future');
        }
    }

    console.log('Purchase plan validated');
    console.log('Starting simulation...');

    let totalPurchasedItems = 0;

    // Execute all planned purchases
    for (const purchase of plan) {

        const products = purchase.products.map(item => ({
            productId: productMap.get(item.name)._id,
            quantity: item.quantity,
            unit: item.unit,
            packageSize: item.packageSize
        }));

        const result = await simulatePurchase({
            userId: user._id,
            householdId: household._id,
            purchaseDate: purchase.purchaseDate,
            products
        });

        totalPurchasedItems += result.purchasedCount;

        const date = DateTime
            .fromJSDate(purchase.purchaseDate, {
                zone: 'Asia/Jerusalem'
            })
            .toFormat('dd.MM.yyyy');

        console.log(
            `Week ${purchase.week} - ${date}: ` +
            `${result.purchasedCount} products purchased`
        );
    }

    // Retrieve suggestions for the current real date
    const suggestions = await refreshSystemSuggestions(
        household._id,
        new Date()
    );

    // Count purchase history records
    const historyCount = await PurchaseHistory.countDocuments({
        '_id.householdId': household._id
    });

    console.log('------------------------');
    console.log('Simulation completed');
    console.log('Total purchases:', plan.length);
    console.log('Total purchased items:', totalPurchasedItems);
    console.log('Purchase history records:', historyCount);
    console.log('New current week suggestions:', suggestions.addedCount);
}

simulatePurchases()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());