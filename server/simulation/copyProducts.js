const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database.js');

async function copyProducts() {
    // Safety check before connecting
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('This script must run on the demo database only');
    }

    await connectDatabase();

    // Verify the actual connected database
    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    const sourceCollection = mongoose.connection
        .getClient()
        .db('smart_shopping')
        .collection('products');

    const targetCollection = mongoose.connection
        .db
        .collection('products');

    const products = await sourceCollection.find({}).toArray();

    if (products.length === 0) {
        throw new Error('No products found in the source database');
    }

    const operations = products.map(({ _id, ...product }) => ({
        updateOne: {
            filter: { _id },
            update: { $setOnInsert: product },
            upsert: true
        }
    }));

    const result = await targetCollection.bulkWrite(operations);

    console.log(`Source products: ${products.length}`);
    console.log(`New products copied: ${result.upsertedCount}`);
    console.log('Product catalog is ready');
}

copyProducts()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());