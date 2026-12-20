import { post } from './api';

export function inviteToHousehold(householdId, invitationData) {
    return post(`/households/${householdId}/invites`, invitationData);
}

export function acceptInvitation(invitationData) {
    return post('/invites/accept', invitationData);
}


export function declineInvitation(invitationData) {
    return post('/invites/decline', invitationData);
}