import { post } from "./api";

export function checkout(householdId, listId, userToken) {
    return post(`/households/${householdId}/lists/${listId}/checkout`,null, userToken);
}