import { post } from './api';

export function register(userData) {
    return post('/api/auth/register', userData);
}

export function login(userData) {
    return post('/api/auth/login', userData);
}