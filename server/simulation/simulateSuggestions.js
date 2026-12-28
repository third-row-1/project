const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database.js');

const Household = require('../models/household.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

const {
    refreshSystemSuggestions
} = require('../services/suggestions.service.js');

async function simulateSuggestions() {
    // Safety checks
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('Demo database only');
    }

    await connectDatabase();

    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    // Find the demo household
    const household = await Household.findOne({
        name: 'משפחת לוי'
    });

    if (!household) {
        throw new Error('Demo household not found');
    }

    const currentList = await ShoppingList.findOne({
        householdId: household._id,
        type: 'current_week'
    });

    if (!currentList || currentList.items.length > 0) {
        throw new Error('Expected an empty current shopping list');
    }

    // Test 1: Before the relevant week
    const earlyResult = await refreshSystemSuggestions(
        household._id,
        new Date('2026-11-14T10:00:00+02:00')
    );

    console.log('Before relevant week:', earlyResult);

    // Test 2: During the relevant week
    const relevantResult = await refreshSystemSuggestions(
        household._id,
        new Date('2026-11-15T10:00:00+02:00')
    );

    console.log('During relevant week:', relevantResult);

    // Test 3: Repeated refresh
    const repeatedResult = await refreshSystemSuggestions(
        household._id,
        new Date('2026-11-15T10:00:00+02:00')
    );

    console.log('Repeated refresh:', repeatedResult);

    // Display the updated shopping list
    const list = await ShoppingList.findOne({
        householdId: household._id,
        type: 'current_week'
    }).lean();

    console.log('Shopping list items:', list.items);
}

simulateSuggestions()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());