
const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const PurchaseHistory = require('../models/purchaseHistory.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

const {
    connectTestDatabase,
    clearTestDatabase,
    closeTestDatabase
} = require('./testSetup.js');

const { updatePurchaseHistory } = require('../services/prediction.service.js');

// מזהים קבועים לצורכי הבדיקות
const productId = new mongoose.Types.ObjectId();
const householdId = new mongoose.Types.ObjectId();

// יצירת רשימת קניות עם מוצר בעגלה
async function createShoppingList(quantity = 2) {
    await ShoppingList.create({
        name: 'Test shopping list',
        type: 'current_week',
        householdId,
        items: [
            {
                productId,
                productName: 'Test product',
                quantity,
                unit: {
                    name: 'unit',
                    value: 1
                },
                packageSize: {
                    name: 'package',
                    value: 1
                },
                statuses: ['in_cart']
            }
        ]
    });
}

describe('Purchase history prediction tests', () => {

    before(async () => {
        await connectTestDatabase();
    });

    beforeEach(async () => {
        await clearTestDatabase();
    });

    after(async () => {
        await closeTestDatabase();
    });

    // בדיקה 1: רכישה ראשונה
    it('First purchase - should create purchase history', async () => {
        await createShoppingList();

        const currentDate = new Date('2026-01-01');

        const result = await updatePurchaseHistory({
            productId,
            householdId,
            currentDate
        });

        console.log('\nProduct after first purchase:');
        console.log(result.toObject());

        assert.equal(result.previousQuantity, 2);
        assert.equal(
            result.previousDate.getTime(),
            currentDate.getTime()
        );

        assert.deepEqual(result.consumptionRate, []);
        assert.deepEqual(result.timeIntervals, []);

        assert.equal(result.quantityToPropose, undefined);
        assert.equal(result.dateToPropose, undefined);

        // בדיקה שהמסמך נשמר במסד הנתונים
        const savedProduct = await PurchaseHistory.findOne({
            '_id.productId': productId,
            '_id.householdId': householdId
        });

        assert.ok(savedProduct);
    });

    // בדיקה 2: רכישה שנייה
    it('Second purchase - should calculate prediction', async () => {
        const previousDate = new Date('2026-01-01');
        const currentDate = new Date('2026-01-06');

        await PurchaseHistory.create({
            _id: {
                productId,
                householdId
            },
            previousQuantity: 10,
            previousDate,
            consumptionRate: [],
            timeIntervals: []
        });

        await createShoppingList();

        const result = await updatePurchaseHistory({
            productId,
            householdId,
            currentDate
        });

        console.log('\nProduct after second purchase:');
        console.log(result.toObject());

        assert.deepEqual(result.consumptionRate, [2]);
        assert.deepEqual(result.timeIntervals, [5]);

        assert.equal(result.quantityToPropose, 10);

        assert.equal(
            result.dateToPropose.getTime(),
            new Date('2026-01-11').getTime()
        );

        // בדיקת עדכון נתוני הרכישה האחרונה
        assert.equal(result.previousQuantity, 2);
        assert.equal(
            result.previousDate.getTime(),
            currentDate.getTime()
        );
    });

    // בדיקה 3: רכישה שלישית וחישוב חציון
    it('Third purchase - should calculate medians', async () => {
        const previousDate = new Date('2026-01-06');
        const currentDate = new Date('2026-01-16');

        await PurchaseHistory.create({
            _id: {
                productId,
                householdId
            },
            previousQuantity: 20,
            previousDate,
            consumptionRate: [2, 4],
            timeIntervals: [5, 10]
        });

        await createShoppingList();

        const result = await updatePurchaseHistory({
            productId,
            householdId,
            currentDate
        });

        console.log('\nProduct after third purchase:');
        console.log(result.toObject());

        assert.deepEqual(result.consumptionRate, [2, 4, 2]);
        assert.deepEqual(result.timeIntervals, [5, 10, 10]);

        assert.equal(result.quantityToPropose, 20);

        assert.equal(
            result.dateToPropose.getTime(),
            new Date('2026-01-26').getTime()
        );
    });
    // בדיקה 4: עשר רכישות רצופות
    it('Ten purchases - should update prediction after every purchase', async () => {

        const quantities = [2, 2, 3, 2, 3, 3, 2, 4, 3, 2];

        const startDate = new Date('2026-01-01');

        let result;

        for (let i = 0; i < 10; i++) {

            // כל רכישה מתבצעת בהפרש של 5 ימים
            const currentDate = new Date(
                startDate.getTime() + i * 5 * 24 * 60 * 60 * 1000
            );

            // מחיקת רשימת הקניות הקודמת
            await ShoppingList.deleteMany({
                householdId,
                type: 'current_week'
            });

            // יצירת רשימת קניות חדשה עם הכמות הנוכחית
            await createShoppingList(quantities[i]);

            // עדכון היסטוריית הרכישות
            result = await updatePurchaseHistory({
                productId,
                householdId,
                currentDate
            });

            console.log(`\n========== Purchase ${i + 1} ==========`);
            console.log('Purchase quantity:', quantities[i]);
            console.log('Purchase date:', currentDate);
            console.log('Product after update:');
            console.log(result.toObject());
        }

        // בדיקת התוצאה הסופית

        assert.equal(result.previousQuantity, 2);

        assert.equal(
            result.previousDate.getTime(),
            new Date('2026-02-15').getTime()
        );

        assert.equal(result.consumptionRate.length, 9);
        assert.equal(result.timeIntervals.length, 9);

        assert.equal(result.quantityToPropose, 3);

        assert.equal(
            result.dateToPropose.getTime(),
            new Date('2026-02-20').getTime()
        );
    });
});
