import { get, post } from './api';

export function createHousehold(householdData) {
    return post('/households', householdData);
}

export function getHouseholdById(householdId) {
    return get(`/households/${householdId}`);
}

export function getAllHouseholds(userId) {
    return get(`/households/${userId}`);
}

export function leaveHousehold(householdId) {
    return post(`/households/${householdId}/leave`);
}


