const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const { getSimulationStartDate } = require('./purchasePlan.js');

const connectDatabase = require('../config/database.js');
const { register } = require('../services/user.service.js');
const { createHousehold } = require('../services/households.service.js');

const User = require('../models/user.model.js');
const Household = require('../models/household.model.js');

async function seedDemo() {
    // Safety checks
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('Demo database only');
    }

    const password = process.env.DEMO_PASSWORD;

    if (!password || password.length < 8) {
        throw new Error('Missing or invalid DEMO_PASSWORD');
    }

    if (!process.env.JWT_SECRET) {
        throw new Error('Missing JWT_SECRET');
    }

    await connectDatabase();

    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    // Simulated account creation date
    const creationDate = getSimulationStartDate();

    const email = 'demo.admin@example.test';

    // Create demo user if needed
    let user = await User.findOne({ email });

    if (!user) {
        const result = await register({
            userName: 'דוד לוי',
            email,
            password
        }, creationDate);

        user = result.user;
        console.log('Demo user created');
    } else {
        console.log('Demo user already exists');
    }

    // Create demo household if needed
    let household = await Household.findOne({
        name: 'משפחת לוי',
        users: user._id
    });

    if (!household) {
        household = await createHousehold({
            name: 'משפחת לוי',
            userId: user._id
        }, user.dateAccountCreated);

        console.log('Demo household created');
    } else {
        console.log('Demo household already exists');
    }

    console.log('Email:', email);
    console.log('User creation date:', user.dateAccountCreated);
    console.log('Household creation date:', household.dateAccountCreated);
    console.log('Demo setup completed');
}

seedDemo()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());