import { post } from './api';

export function inviteToHousehold(householdId, invitationData, userToken) {
    return post(`/households/${householdId}/invites`, invitationData, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}

export function acceptInvitation(invitationData, userToken) {
    return post('/invites/accept', invitationData, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}


export function declineInvitation(invitationData, userToken) {
    return post('/invites/decline', invitationData, {
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
}
