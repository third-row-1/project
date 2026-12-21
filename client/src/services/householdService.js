import { get, post, patch, deleteRequest } from './api';

export function createHousehold(householdData, userToken) {
    return post('/households', householdData, userToken);
}

export function getHouseholdById(householdId, userToken) {
    return get(`/households/${householdId}`, userToken);
}

export function getAllHouseholds(userToken) {
    return get('/households', userToken);
}

export function leaveHousehold(householdId, userToken) {
    return post(`/households/${householdId}/leave`, {}, userToken);
}

// Proposed endpoint - not implemented on the server
export function setPermission(householdId, userId, role, userToken) {
    return patch(
        `/households/${householdId}/permissions`,
        { userId, role },
        userToken
    );
}

// Proposed endpoint - not implemented on the server
export function removeMember(householdId, userId, userToken) {
    return deleteRequest(
        `/households/${householdId}/members/${userId}`,
        userToken
    );
}

// Proposed endpoint - not implemented on the server
export function deleteHousehold(householdId, userToken) {
    return deleteRequest(
        `/households/${householdId}`,
        userToken
    );
}