const { AppError } = require('../middleware/error.middleware.js');
const { RECEIPT_PROMPT } = require('../config/receiptPrompt.js');


const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 60 * 1000;




//--------------------------------------------פונקציה זו צריכה דיוק בקוד, להשמיט קוד מיותר. ולסמוך על ניתוח ג'מיני על פי הפרומפט 
// שולח את ה-PDF + רשימת המוצרים ל-Gemini ומחזיר את התוצאה אחרי ולידציה.
// products: מסמכי מוצר מלאים, כאשר _id הוחלף ב-id (מחרוזת)
async function analyzeReceipt(pdfBuffer, products) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) {
    throw new AppError('Receipt analysis is not configured', 500, 'AI_NOT_CONFIGURED');
  }


  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          { inline_data: { mime_type: 'application/pdf', data: pdfBuffer.toString('base64') } },
          { text: RECEIPT_PROMPT },
          { text: `MASTER PRODUCT LIST (JSON):\n${JSON.stringify(products)}` },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0,
    },
  };


  let res;
  try {
    res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    console.error('Receipt AI request failed:', err.message);
    throw new AppError('Receipt analysis service is unavailable', 502, 'AI_UNAVAILABLE');
  }


  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('Receipt AI error:', res.status, detail.slice(0, 500));
    if (res.status === 429) {
      throw new AppError('Too many analysis requests, try again later', 429, 'AI_RATE_LIMIT');
    }
    throw new AppError('Receipt analysis failed', 502, 'AI_FAILED');
  }


  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();
  if (!text) {
    throw new AppError('Receipt analysis returned no result', 502, 'AI_EMPTY');
  }


  return validateResult(text, products);
}


//------------------------------------------------------ גם זה טעון בדיקה 
// לא סומכים על הפלט של ה-AI: מוודאים מבנה, ש-productId קיים ברשימה, וש-quantity חוקי.
function validateResult(text, products) {
  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^(?:json)?\s*|\s*$/g, ''));




  } catch {
    throw new AppError('Receipt analysis returned invalid data', 502, 'AI_INVALID_JSON');
  }


  const byId = new Map(products.map((p) => [p.id, p]));
  const merged = new Map();
  const unmatched = [];


  const rawItems = Array.isArray(parsed?.items) ? parsed.items : [];
  for (const raw of rawItems) {
    const product = byId.get(String(raw?.productId));
    const quantity = Number(raw?.quantity);
    const receiptName = typeof raw?.receiptName === 'string' ? raw.receiptName : '';


    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      if (receiptName) unmatched.push({ receiptName });
      continue;
    }


    // אותו מוצר בכמה שורות בקבלה: מאחדים וסוכמים כמויות
    const existing = merged.get(product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      merged.set(product.id, {
        productId: product.id,
        productName: product.productName,
        quantity,
        receiptName,
      });
    }
  }


  const rawUnmatched = Array.isArray(parsed?.unmatched) ? parsed.unmatched : [];
  for (const raw of rawUnmatched) {
    const receiptName = typeof raw === 'string' ? raw : raw?.receiptName;
    if (typeof receiptName === 'string' && receiptName) unmatched.push({ receiptName });
  }


  return { items: [...merged.values()], unmatched };
}


module.exports = { analyzeReceipt };