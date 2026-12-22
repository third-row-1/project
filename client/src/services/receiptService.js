import { post } from './api';

// שלב 1: העלאת PDF וקבלת תצוגה מקדימה של הפריטים שזוהו
export function analyzeReceipt(householdId, file) {
  const formData = new FormData();
  formData.append('receipt', file); // שם השדה חייב להיות "receipt"
  return post(`/households/${householdId}/receipts/analyze`, formData);
}

// שלב 2: שמירת הפריטים שאושרו. items: [{ productId, quantity }]
export function applyReceipt(householdId, items) {
  return post(`/households/${householdId}/receipts/apply`, { items });
}