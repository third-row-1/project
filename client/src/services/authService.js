import { post } from './api';

export function register(userData) {
  return post('/auth/register', userData);
}

export function verifyEmail(token) {
  return post('/auth/verify-email', { token });
}

export function resendEmailVerification(email, password) {
  return post('/auth/resend-verification', {
    email,
    password,
  });
}

export function login(userData) {
  return post('/auth/login', userData);
}

export function loginWithGoogle(data) {
  return post('/auth/google', data); // { credential, password? }
}

export function forgotPassword(email) {
  return post('/auth/forgot-password', { email });
}

export function verifyResetCode(email, code) {
  return post('/auth/verify-reset-code', { email, code });
}

export function resetPassword(data) {
  return post('/auth/reset-password', data); // { email, code, resetToken, newPassword }
}

export function logout(token) {
  return post('/auth/logout', null, token);
}