const { processReceipts } = require('../services/receipts.service.js');

// POST /households/:householdId/receipts/analyze
exports.analyzeReceiptHandler = async (req, res, next) => {
  try {
    await processReceipts({
      householdId: req.householdId,
      userId: req.user._id,
      files: req.files,
    });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};