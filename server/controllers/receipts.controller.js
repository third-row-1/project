const { listProducts } = require('../services/products.service.js');
const { analyzeReceipt } = require('../services/receiptAnalysis.service.js');
const { applyReceiptToPreviousWeekList } = require('../services/receiptApply.service.js');


// POST /households/:householdId/receipts/analyze
// שלב 1: מנתח את הקבלה ומחזיר תצוגה מקדימה. לא משנה כלום במסד הנתונים.
//--------------------------------------------------------------------כאן נשלח פרומפט מדויק של מה אני רוצה שיחזור בשלמות
exports.analyzeReceiptHandler = async (req, res, next) => {
  try {
    // כל התכונות של המוצר כפי שנשמרו במסד (productName, category, aliases, unit, packageSizes)
    const products = (await listProducts()).map((doc) => {
      const { _id, __v, ...rest } = doc.toObject();
      return { id: String(_id), ...rest };
    });


    const result = await analyzeReceipt(req.file.buffer, products);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};


//-----------------------------------------יתכן שפונקציה זו מיותרת ואצטרך לזמן פונקציה אחרת שכבר תממוש לשמירת הרשימה השבועית
// POST /households/:householdId/receipts/apply
// שלב 2: מקבל את הפריטים שאושרו ע"י המשתמשת ומעדכן את הרשימה השבועית.
// גוף הבקשה: { items: [{ productId, quantity }] }
exports.applyReceiptHandler = async (req, res, next) => {
  try {
    const result = await applyReceiptToPreviousWeekList({
      householdId: req.params.householdId,
      userId: req.user._id,
      items: req.body?.items,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};