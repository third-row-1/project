const { analyzeReceipt } = require('../services/receiptAnalysis.service.js');

// POST /households/:householdId/receipts/analyze
exports.analyzeReceiptHandler = async (req, res, next) => {
  try {
    const lists = [];
    for (const file of req.files) {
      lists.push(await analyzeReceipt(file));
    }

    res.json({ success: true, lists });
  } catch (err) {
    next(err);
  }
};