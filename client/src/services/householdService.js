import { get, post } from './api';

export function createHousehold(householdData, userToken) {
    return post('/households', householdData, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}

export function getHouseholdById(householdId, userToken) {
    return get(`/households/${householdId}`, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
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


