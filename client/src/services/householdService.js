import { get, post, patch } from './api';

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

export function leaveHousehold(householdId, userToken) {
    return post(`/households/${householdId}/leave`, {}, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}

//???
export function setPermission(householdId, userId, role, userToken) {
    return patch(`/households/${householdId}/permissions`, { userId, role }, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}

export function removeMember(householdId, userId, userToken) {
    return patch(`/households/${householdId}/permissions`, { userId }, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}


export function deleteHousehold(householdId, userToken) {
    return deleteRequest(
        `/households/${householdId}`,
        userToken
    );
}

