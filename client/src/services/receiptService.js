import { post } from './api';

export function analyzeReceipts(householdId, files, userToken) {
    const formData = new FormData();
    files.forEach((file) => formData.append('receipts', file));

    return post(`/households/${householdId}/receipts/analyze`, formData, userToken);
}