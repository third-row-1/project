import { get, post } from './api';

export function createHousehold(householdData) {
    return post('/households', householdData);
}

export function getHouseholdById(householdId) {
    return get(`/households/${householdId}`);
}

export function getAllHouseholds(userToken) {
    return get(`/households`, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}

export function leaveHousehold(householdId) {
    return post(`/households/${householdId}/leave`);
}


