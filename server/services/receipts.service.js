const mongoose = require('mongoose');
const Household = require('../models/household.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');
const { createWeeklyList } = require('./shoppingLists.service.js');
const { checkoutInSession } = require('./checkout.service.js');
const { analyzeReceipt } = require('./receiptAnalysis.service.js');

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// הקבלה הישנה מקבלת תאריך של לפני שבועיים, הבאה של לפני שבוע, והחדשה של היום
function assignReceiptDates(receiptLists) {
  const allHaveDates = receiptLists.every((list) => !Number.isNaN(Date.parse(list.date)));
  const ordered = allHaveDates
    ? [...receiptLists].sort((a, b) => new Date(a.date) - new Date(b.date))
    : receiptLists;

  const now = Date.now();
  return ordered.map((list, index) => ({
    ...list,
    date: new Date(now - (ordered.length - 1 - index) * WEEK_MS),
  }));
}

async function saveReceiptItems({ listId, items, session }) {
  const weeklyList = await ShoppingList.findById(listId).session(session);
  weeklyList.items.push(...items);
  await weeklyList.save({ session });
}

// מרוקנת את הפריטים מהרשימה של השבוע שעבר
async function clearPreviousWeekList(householdId, session) {
  await ShoppingList.updateOne(
    { householdId, type: 'previous_week' },
    { $set: { items: [] } },
    { session }
  );
}

// הפונקציה המזמנת: כל התהליך עבור 3 הקבלות
async function processReceipts({ householdId, userId, files }) {
  const household = await Household.findById(householdId).select('receiptsProcessedAt').lean();
  if (household.receiptsProcessedAt) return;

  const analyzedLists = [];
  for (const file of files) {
    analyzedLists.push(await analyzeReceipt(file));
  }

  const receiptLists = assignReceiptDates(analyzedLists).filter((list) => list.items.length > 0);
  if (receiptLists.length === 0) {
    throw new AppError('No known products were found in the receipts', 422, 'NO_KNOWN_PRODUCTS');
  }

  const { list } = await createWeeklyList({ householdId, userId, name: receiptLists[0].name });

  await mongoose.connection.transaction(async (session) => {
    const marked = await Household.updateOne(
      { _id: householdId, receiptsProcessedAt: null },
      { $set: { receiptsProcessedAt: new Date() } },
      { session }
    );
    if (marked.modifiedCount === 0) return;

    for (const receiptList of receiptLists) {
      await saveReceiptItems({ listId: list._id, items: receiptList.items, session });
      await checkoutInSession({
        listId: list._id,
        householdId,
        purchaseDate: receiptList.date,
        session,
      });
    }

    await clearPreviousWeekList(householdId, session);
  });
}

module.exports = { processReceipts };