import { get, patch } from './api';

export function getCurrentUser() {
    return get('/me');
}

export function updateUser(userData, userId) {
    return patch('/me', userId, userData);
}