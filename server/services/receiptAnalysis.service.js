const { AppError } = require('../middleware/error.middleware.js');
const { RECEIPT_PROMPT } = require('../config/receiptPrompt.js');
const { listProducts } = require('./products.service.js');

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 180 * 1000;
const MAX_ATTEMPTS = 4;

async function analyzeReceipt(file) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) {
    throw new AppError('Receipt analysis is not configured', 500, 'AI_NOT_CONFIGURED');
  }

  const products = await listProducts();

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          { inline_data: { mime_type: 'application/pdf', data: file.buffer.toString('base64') } },
          { text: RECEIPT_PROMPT },
          { text: `MASTER PRODUCT LIST (JSON):\n${JSON.stringify(products)}` },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0,
      thinkingConfig: { thinkingLevel: 'low' },
    },
  };

  let res;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
        res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch (err) {
        console.error('Receipt AI request failed:', err.message);
        if (err.name === 'TimeoutError' && attempt < MAX_ATTEMPTS) continue;
        throw new AppError('Receipt analysis service is unavailable', 502, 'AI_UNAVAILABLE');
    }

    if (res.status !== 503 || attempt === MAX_ATTEMPTS) break;

    console.warn(`Gemini is busy, attempt ${attempt} of ${MAX_ATTEMPTS}`);
    await new Promise((resolve) => setTimeout(resolve, attempt * 10 * 1000));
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

  return JSON.parse(text);
}

module.exports = { analyzeReceipt };