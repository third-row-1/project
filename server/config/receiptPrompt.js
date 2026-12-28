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
You receive a supermarket receipt (PDF, usually in Hebrew) and MASTER PRODUCT LIST, a JSON array of the products that exist in our system.
Convert the receipt into a shopping list. Return ONLY one valid JSON object, with no extra text, in exactly this structure:

{
  "name": "רשימה שבועית",
  "type": "current_week",
  "date": "YYYY-MM-DD",
  "items": [
    {
      "productId": "<_id of the product>",
      "productName": "<productName of the product>",
      "statuses": ["in_cart"],
      "quantity": 1,
      "unit": { "name": "<unit name>", "value": 1 },
      "packageSize": { "name": "<package size name>", "value": 1 },
      "notes": ""
    }
  ]
}

Which products to include:
1. Include a receipt line only if it is the same product as one in MASTER PRODUCT LIST. Compare with "productName" and "aliases". Receipt names are often shortened or include a brand, so match by meaning.
2. If a line has no matching product, or you are not sure, leave it out. Never invent a product.
3. Ignore lines that are not products: discounts, deposits, bags, delivery, totals, tax and payment. Leave out returned or cancelled products.
4. Each product appears only once in "items". If it is on several lines, add up the quantities.
5. If no line matches, return "items": [].

How to fill each field:
6. "date": the purchase date printed on the receipt. Israeli receipts write day before month. If it is not readable, use null.
7. "productId" and "productName": copy exactly from "_id" and "productName" of the matching product.
8. "unit": copy one object exactly (name and value) from the product's "unit" array: the one that fits the receipt line, or the first one if it is not clear. If the "unit" array is empty, leave the product out.
9. "packageSize": copy one object exactly from the product's "packageSizes" array: the one that fits the receipt line, or the first one if it is not clear. If the "packageSizes" array is empty, omit the "packageSize" field.
10. "quantity": a number greater than 0. With "packageSize", it is the number of packages bought. Without it, it is the amount bought, measured in the chosen "unit" (for example 1.25 for 1.25 kg when the unit is ק״ג). Do not confuse quantity with price or barcode.
10a. If there is no "packageSize", the chosen unit is a weight or volume, and the receipt counts packages or pieces, convert to that unit. Example: 2 packages of 500 גרם with unit ק״ג is quantity 1, not 2. Take the package weight from the receipt line; if it is not written, use a typical weight for that product.
11. If the quantity is not clear on the receipt, use a reasonable average amount that a family buys in one week.
12. "name", "type", "statuses" and "notes" stay exactly as shown above. Do not add any other fields.
`;

module.exports = { RECEIPT_PROMPT };