import { post, get } from "./api";

export function checkout(householdId, listId, userToken) {
    return post(
        `/households/${householdId}/lists/${listId}/checkout`,
        null,
        userToken
    );
}

export function validateCheckout(householdId, listId, userToken) {
    return get(
        `/households/${householdId}/lists/${listId}/checkout/validate`,
        userToken
    );
}