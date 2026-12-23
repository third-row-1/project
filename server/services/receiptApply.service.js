const mongoose = require('mongoose');
const Product = require('../models/product.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');
const Household = require('../models/household.model.js');

//------------------------------------יתכן שאיננו צריכים קובץ זה, בהתחשב בשימוש ברשימה השבועית ובמימוש הקיים לה כבר
// סטטוס שמקבל פריט שמקורו בקבלה (נקנה בפועל). ערכים אפשריים לפי הסכמה:
// 'system_suggested' | 'user_suggested' | 'approved' | 'in_cart'
const RECEIPT_ITEM_STATUS = 'in_cart';
// const DEFAULT_LIST_NAME = 'רשימה שבועית';
const PREVIOUS_WEEK_LIST_NAME = 'רשימה של שבוע שעבר';
const MAX_ITEMS = 200;


// הנתונים מגיעים מהלקוח, ולכן מנקים ומאמתים אותם מחדש כאן.
function cleanItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new AppError('Receipt items are required.', 400, 'ITEMS_REQUIRED');
    }
    if (items.length > MAX_ITEMS) {
        throw new AppError('Too many items.', 400, 'TOO_MANY_ITEMS');
    }


    const quantities = new Map();
    for (const raw of items) {
        if (!mongoose.isObjectIdOrHexString(raw?.productId)) {
            throw new AppError('Invalid product ID.', 400, 'INVALID_ID');
        }
        const quantity = Number(raw.quantity);
        if (!Number.isFinite(quantity) || quantity <= 0) {
            throw new AppError('Invalid quantity.', 400, 'INVALID_QUANTITY');
        }
        const id = String(raw.productId);
        quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    return quantities;
}


// מחליף את כל הפריטים ברשימה השבועית של משק הבית בפריטים מהקבלה.
//  - פריטים קיימים ברשימה שאינם בקבלה נמחקים.
//  - מוצר שהיה כבר ברשימה שומר על יחידת המידה ועל גודל האריזה שהיו לו.
//  - מוצר חדש מקבל את יחידת המידה הראשונה שלו (unit[0]).
//  - מוצר שלא קיים, או שאין לו יחידות מידה, מדולג ומדווח ב-skipped.
//  - אם לא נשאר אף פריט תקין, הרשימה לא נוגעת (מונע מחיקה בטעות).
async function applyReceiptToPreviousWeekList({ householdId, userId, items }) {
    if (!mongoose.isObjectIdOrHexString(householdId)) {
        throw new AppError('Invalid household ID.', 400, 'INVALID_HOUSEHOLD_ID');
    }
    if (!userId) {
        throw new AppError('Authentication required.', 401, 'UNAUTHENTICATED');
    }


    const quantities = cleanItems(items);


    const products = await Product.find({ _id: { $in: [...quantities.keys()] } })
        .select('productName unit')
        .lean();
    const productById = new Map(products.map((p) => [String(p._id), p]));


    // מחזיר את הרשימה השבועית הקיימת, או יוצר אחת אם אין (כולל בדיקת חברות במשק הבית)
    const list = await getOrCreatePreviousWeekList({ householdId, userId });
    const previousByProduct = new Map((list.items ?? []).map((i) => [String(i.productId), i]));


    const newItems = [];
    const skipped = [];


    for (const [productId, quantity] of quantities) {
        const product = productById.get(productId);
        if (!product) {
            skipped.push({ productId, reason: 'PRODUCT_NOT_FOUND' });
            continue;
        }


        const previous = previousByProduct.get(productId);
        const unit = previous?.unit ?? product.unit?.[0];
        if (!unit) {
            skipped.push({ productId, productName: product.productName, reason: 'NO_UNIT' });
            continue;
        }


        const item = {
            _id: new mongoose.Types.ObjectId(),
            productId: product._id,
            productName: product.productName,
            status: RECEIPT_ITEM_STATUS,
            suggester: userId,
            approver: userId,
            quantity,
            unit: { name: unit.name, value: unit.value },
            notes: '',
        };
        if (previous?.packageSize?.name) {
            item.packageSize = { name: previous.packageSize.name, value: previous.packageSize.value };
        }
        newItems.push(item);
    }


    if (newItems.length === 0) {
        throw new AppError('No valid items to save.', 422, 'NO_VALID_ITEMS');
    }


    const result = await ShoppingList.updateOne(
        { _id: list._id, householdId: list.householdId },
        { $set: { items: newItems } },
        { runValidators: true }
    );
    if (result.matchedCount === 0) {
        throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
    }


    try {
       //wait //קריאה לCHECKOUT בלבד היא ממשת הכל.
        } catch (err) {
        // כשל באלגוריתם לא מבטל את עדכון הרשימה שכבר נשמר
    }


    return {
        listId: list._id,
        saved: newItems.length,
        removed: (list.items ?? []).length,
        skipped,
    };
}


module.exports = { applyReceiptToPreviousWeekList };