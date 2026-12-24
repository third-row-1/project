const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

const PurchaseHistory = require('../models/purchaseHistory.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const Product = require('../models/product.model.js');

const {
    refreshSystemSuggestions
} = require('../services/suggestions.service.js');

let mongoServer;

const TEST_DATE = new Date('2026-12-23T10:00:00Z');

async function createTestData({
    productOverrides = {},
    historyOverrides = {}
} = {}) {

    const householdId = new mongoose.Types.ObjectId();

    const product = await Product.create({
        productName: 'חלב',
        category: 'מוצרי חלב וביצים',
        unit: [
            { name: 'ליטר', value: 1000 }
        ],
        packageSizes: [],
        ...productOverrides
    });

    const list = await ShoppingList.create({
        name: 'Test shopping list',
        householdId,
        type: 'current_week',
        items: []
    });

    const history = await PurchaseHistory.create({
        _id: {
            productId: product._id,
            householdId
        },
        previousQuantity: 2000,
        previousDate: new Date('2026-12-17T10:00:00Z'),
        previousUnit: {
            name: 'ליטר',
            value: 1000
        },
        previousPackageSize: null,
        quantityToPropose: 2400,
        dateToPropose: new Date('2026-12-25T10:00:00Z'),
        lastSuggestionProcessedAt: null,
        ...historyOverrides
    });

    return { householdId, product, list, history };
}

describe('System suggestions tests', () => {

    before(async () => {
        mongoServer = await MongoMemoryReplSet.create({
            replSet: { count: 1 }
        });

        await mongoose.connect(mongoServer.getUri());

        await Product.init();
        await ShoppingList.init();
        await PurchaseHistory.init();
    });

    beforeEach(async () => {
        await Product.deleteMany({});
        await ShoppingList.deleteMany({});
        await PurchaseHistory.deleteMany({});
    });

    after(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    it('Should add a suggestion for the current week', async () => {

        const { householdId, product, list } = await createTestData();

        const result = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(result.addedCount, 1);
        assert.equal(updatedList.items.length, 1);

        const item = updatedList.items[0];

        assert.equal(String(item.productId), String(product._id));
        assert.equal(item.quantity, 3);
        assert.equal(item.unit.name, 'ליטר');
        assert.deepEqual(item.statuses, ['system_suggested']);
    });


    it('Should not add a suggestion for next week', async () => {

        const { householdId, list } = await createTestData({
            historyOverrides: {
                dateToPropose: new Date('2026-12-29T10:00:00Z')
            }
        });

        const result = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(result.addedCount, 0);
        assert.equal(updatedList.items.length, 0);
    });

    it('Should add an overdue suggestion', async () => {

        const { householdId, list } = await createTestData({
            historyOverrides: {
                dateToPropose: new Date('2026-12-18T10:00:00Z')
            }
        });

        const result = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(result.addedCount, 1);
        assert.equal(updatedList.items.length, 1);
    });

    it('Should ignore purchase history without a prediction', async () => {

        const { householdId, list } = await createTestData({
            historyOverrides: {
                dateToPropose: undefined,
                quantityToPropose: undefined
            }
        });

        const result = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(result.addedCount, 0);
        assert.equal(updatedList.items.length, 0);
    });

    it('Should not duplicate an existing product', async () => {

        const { householdId, product, list } = await createTestData();

        await ShoppingList.updateOne(
            { _id: list._id },
            {
                $push: {
                    items: {
                        productId: product._id,
                        productName: product.productName,
                        quantity: 7,
                        unit: { name: 'ליטר', value: 1000 },
                        statuses: ['approved']
                    }
                }
            }
        );

        const result = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(result.addedCount, 0);
        assert.equal(updatedList.items.length, 1);
        assert.equal(updatedList.items[0].quantity, 7);
        assert.deepEqual(updatedList.items[0].statuses, ['approved']);
    });

    it('Should not duplicate suggestions after repeated refresh', async () => {

        const { householdId, list } = await createTestData();

        const firstResult = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const secondResult = await refreshSystemSuggestions(
            householdId,
            TEST_DATE
        );

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(firstResult.addedCount, 1);
        assert.equal(secondResult.addedCount, 0);
        assert.equal(updatedList.items.length, 1);
    });

    it('Should return a deleted suggestion only next week', async () => {

        const { householdId, product, list } = await createTestData();

        // הכנסת ההצעה לרשימה
        await refreshSystemSuggestions(householdId, TEST_DATE);

        // הדמיית מחיקת ההצעה על ידי המשתמש
        await ShoppingList.updateOne(
            { _id: list._id },
            {
                $pull: {
                    items: { productId: product._id }
                }
            }
        );

        // כניסה נוספת באותו שבוע
        const sameWeekResult = await refreshSystemSuggestions(
            householdId,
            new Date('2026-12-24T10:00:00Z')
        );

        const sameWeekList = await ShoppingList.findById(list._id).lean();

        assert.equal(sameWeekResult.addedCount, 0);
        assert.equal(sameWeekList.items.length, 0);

        // כניסה בשבוע הבא
        const nextWeekResult = await refreshSystemSuggestions(
            householdId,
            new Date('2026-12-27T10:00:00Z')
        );

        const nextWeekList = await ShoppingList.findById(list._id).lean();

        assert.equal(nextWeekResult.addedCount, 1);
        assert.equal(nextWeekList.items.length, 1);
    });

    it('Should use the previous unit and package size', async () => {

        const { householdId, list } = await createTestData({
            productOverrides: {
                unit: [
                    { name: 'מ״ל', value: 1 },
                    { name: 'ליטר', value: 1000 }
                ],
                packageSizes: [
                    { name: 'ליטר', value: 1 },
                    { name: 'חצי ליטר', value: 0.5 }
                ]
            },
            historyOverrides: {
                previousPackageSize: {
                    name: 'חצי ליטר',
                    value: 0.5
                }
            }
        });

        await refreshSystemSuggestions(householdId, TEST_DATE);

        const updatedList = await ShoppingList.findById(list._id).lean();
        const item = updatedList.items[0];

        assert.equal(item.quantity, 5);
        assert.equal(item.unit.name, 'ליטר');
        assert.equal(item.packageSize.value, 0.5);
    });

    it('Should support old purchase history records', async () => {

        const { householdId, product, list } = await createTestData();

        await PurchaseHistory.updateOne(
            {
                '_id.productId': product._id,
                '_id.householdId': householdId
            },
            {
                $unset: {
                    previousUnit: 1,
                    previousPackageSize: 1,
                    lastSuggestionProcessedAt: 1
                }
            }
        );

        await refreshSystemSuggestions(householdId, TEST_DATE);

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(updatedList.items.length, 1);
        assert.equal(updatedList.items[0].quantity, 3);
        assert.equal(updatedList.items[0].unit.name, 'ליטר');
    });

    it('Should only retrieve suggestions for the selected household', async () => {

        const firstHousehold = await createTestData();

        const secondHousehold = await createTestData({
            productOverrides: {
                productName: 'מיץ'
            }
        });

        await refreshSystemSuggestions(
            firstHousehold.householdId,
            TEST_DATE
        );

        const firstList = await ShoppingList.findById(
            firstHousehold.list._id
        ).lean();

        const secondList = await ShoppingList.findById(
            secondHousehold.list._id
        ).lean();

        assert.equal(firstList.items.length, 1);
        assert.equal(secondList.items.length, 0);
        assert.equal(firstList.items[0].productName, 'חלב');
    });

    it('Should update lastSuggestionProcessedAt', async () => {

        const { householdId, product } = await createTestData();

        await refreshSystemSuggestions(householdId, TEST_DATE);

        const history = await PurchaseHistory.findOne({
            '_id.productId': product._id,
            '_id.householdId': householdId
        }).lean();

        assert.equal(
            history.lastSuggestionProcessedAt.getTime(),
            TEST_DATE.getTime()
        );
    });

    it('Should prevent duplicates during concurrent refreshes', async () => {

        const { householdId, list } = await createTestData();

        const results = await Promise.all([
            refreshSystemSuggestions(householdId, TEST_DATE),
            refreshSystemSuggestions(householdId, TEST_DATE)
        ]);

        const updatedList = await ShoppingList.findById(list._id).lean();

        assert.equal(updatedList.items.length, 1);

        assert.equal(
            results[0].addedCount + results[1].addedCount,
            1
        );
    });

});