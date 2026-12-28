const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database.js');
const Product = require('../models/product.model.js');

async function inspectProducts() {
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('Demo database only');
    }

    await connectDatabase();

    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    const products = await Product.find({
        productName: /חלב|לחם|ביצ|עגבנ|מלפפ|אבוקדו|תפוח|גבינ|יוגורט|פסטה|אורז|טונה|שמן|סוכר|נוזל כלים/
    })
        .sort({ productName: 1 })
        .lean();

    for (const product of products) {
        console.log({
            name: product.productName,
            units: product.unit,
            packageSizes: product.packageSizes
        });
    }
}

inspectProducts()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());