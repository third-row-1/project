const ShoppingList = require('../models/shoppingList.model.js');
const { createWeeklyList } = require('./shoppingLists.service.js');
const { saveCheckoutHistory } = require('./checkout.service.js');
const { analyzeReceipt } = require('./receiptAnalysis.service.js');

async function saveReceiptList({ householdId, userId, receiptList }) {
  const { list } = await createWeeklyList({
    householdId,
    userId,
    name: receiptList.name,
  });

  const weeklyList = await ShoppingList.findById(list._id);
  weeklyList.items.push(...receiptList.items);
  await weeklyList.save();

  return weeklyList._id;
}

async function saveAndCheckoutReceipt({ householdId, userId, receiptList }) {
  const listId = await saveReceiptList({ householdId, userId, receiptList });

  return saveCheckoutHistory({
    listId,
    householdId,
    purchaseDate: new Date(receiptList.date),
  });
}

// מרוקנת את הפריטים מהרשימה של השבוע שעבר
async function clearPreviousWeekList(householdId) {
  await ShoppingList.updateOne(
    { householdId, type: 'previous_week' },
    { $set: { items: [] } }
  );
}

// הפונקציה המזמנת: כל התהליך עבור 3 הקבלות
async function processReceipts({ householdId, userId, files }) {
  const receiptLists = [];
  
  for (const file of files) {
    receiptLists.push(await analyzeReceipt(file));
  }

  receiptLists.sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const receiptList of receiptLists) {
    await saveAndCheckoutReceipt({ householdId, userId, receiptList });
  }

  await clearPreviousWeekList(householdId);
}

module.exports = { processReceipts };