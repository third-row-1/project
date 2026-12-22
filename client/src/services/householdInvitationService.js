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

export function declineInvitation(householdId, userToken) {
    return deleteRequest(
        `/households/${householdId}/invitations`,
        userToken
    );
}