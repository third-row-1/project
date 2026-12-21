import { post } from './api';

export function inviteToHousehold(householdId, invitationData, userToken) {
    return post(
        `/households/${householdId}/invitations`,
        invitationData,
        userToken
    );
}

export function acceptInvitation(invitationData, userToken) {
    return post('/invites/accept', invitationData, userToken);
}

export function declineInvitation(invitationData, userToken) {
    return post('/invites/decline', invitationData, userToken);
}