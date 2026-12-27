
import { post, deleteRequest } from './api';

export function inviteToHousehold(householdId, invitationData, userToken) {
    return post(
        `/households/${householdId}/invitations`,
        invitationData,
        userToken
    );
}

export function acceptInvitation(householdId, userToken) {
    return post(
        `/invites/${householdId}/accept`,
        {},
        userToken
    );
}

// דחיית הזמנה על ידי המשתמש המוזמן
export function declineInvitation(householdId, userToken) {
    return post(
        `/invites/${householdId}/decline`,
        {},
        userToken
    );
}

// מחיקת הזמנה על ידי מנהל משק הבית
export function deleteHouseholdInvitation(householdId, invitationId, userToken) {
    return deleteRequest(
        `/households/${householdId}/invitations/${invitationId}`,
        userToken
    );
}