import { post } from './api';

export function register(userData) {
    return post('/auth/register', userData);
}

export function login(userData) {
    return post('/auth/login', userData);
}