import { get, getById, post, patch, deleteRequest } from './api';

// export function getHouseholdLists(householdId) {
//     return get(`/households/${householdId}/lists`);
// }
export function getCurrentHouseholdLists(householdId, token) {
    return get(`/households/${householdId}/lists/by-type/current_week`, token);
}


// export function getListById(listId) {
//     return getById('/lists', listId);
// }

export function getHouseholdListsByType(householdId, type, token) {
    return get(`/households/${householdId}/lists/by-type/${type}`, token);
}


export function getListById(listId, token, signal) {
    return getById('/lists', listId, token, signal);
}



// export function createList(householdId, data) {
//     return post(`/households/${householdId}/lists`, data);
// }

// export function updateList(listId, data) {
//     return patch(`/shoppingLists/${listId}`, data);
// }




export function deleteList(listId, token) {
    return deleteRequest(`/lists/${listId}`, token);
}

export function createSpecialList(
    householdId, name, scheduledDate, token
) {
    return post(
        `/households/${householdId}/lists/special`,
        { name, scheduledDate },
        token
    );
}

export function refreshSmartList(householdId, token) {
    return post(
        `/households/${householdId}/smart-list/refresh`,
        {},
        token
    );
}

// export function checkoutList(listId) {
//     return post(`/lists/${listId}/checkout`);
// }


export function addShoppingListItem(listId, data, token) {
    return post(`/lists/${listId}/items`, data, token);
}
// עדכון מוצר בודד מתוך הרשימה
export function updateShoppingListItem(listId, itemId, data, token) {
    return patch(`/lists/${listId}/items/${itemId}`, data, token);
}
// מחיקת מוצר בודד מתוך רשימה
export const removeShoppingListItem = (listId, itemId, token) => {
    return deleteRequest(`/lists/${listId}/items/${itemId}`, token);
};
