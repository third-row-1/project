// כאן כותבים את הפרומפט. זה הקובץ היחיד שצריך לערוך בשביל ניסוח הפרומפט.
//
// מה כבר נשלח ל-AI אוטומטית (לא צריך לכתוב בפרומפט):
//   1. קובץ ה-PDF של הקבלה
//   2. הטקסט שלמטה
//   3. הודעה נפרדת עם רשימת המוצרים הראשית בפורמט JSON: מערך של מוצרים כפי שהם שמורים במסד, כאשר id מופיע בשם id:
//      {
//   "name": "רשימה שבועית",
//   "type": "current_week",
//   "date": "<תאריך הקבלה, YYYY-MM-DD>",
//   "items": [
//     {
//       "productId": "<_id מרשימת המוצרים>",
//       "productName": "<productName מרשימת המוצרים>",
//       "statuses": ["in_cart"],
//       "quantity": 2,
//       "unit": { "name": "<מתוך unit של המוצר>", "value": 1 },
//       "notes": ""
//     }
//   ]
// }
//
const RECEIPT_PROMPT = `
This is a test run. Do not analyze which products appear on the receipt.
Return ONLY one valid JSON object, with no extra text, in exactly this structure:

{
  "name": "רשימה שבועית",
  "type": "current_week",
  "date": "YYYY-MM-DD",
  "items": [
    {
      "productId": "<_id>",
      "productName": "<productName>",
      "statuses": ["in_cart"],
      "quantity": 2,
      "unit": { "name": "<unit name>", "value": 1 },
      "notes": ""
    }
  ]
}

Rules:
1. "date" is the purchase date printed on the receipt, in YYYY-MM-DD format.
2. "items" contains exactly 3 items: the first 3 products in MASTER PRODUCT LIST whose "unit" array is not empty.
3. "productId" and "productName" are copied exactly from the product's "_id" and "productName".
4. "unit" is copied exactly (name and value) from the first element of the product's "unit" array.
5. "quantity" is a made-up whole number between 1 and 5.
6. "name", "type", "statuses" and "notes" stay exactly as shown above.
7. Each product appears only once. Do not add any other fields.
`;

// const RECEIPT_PROMPT = "TODO: כתבי כאן את הפרומפט.";


module.exports = { RECEIPT_PROMPT };