import { get, getById,patch, put } from "./api";

export function getCurrentUser(token) {
  return get("/me", token);
}

export function updateUser(userData, token) {
  return patch("/users/me", userData, token);
}

export function changePassword(passwordData, token) {
  return put("/users/me/password", passwordData, token);
}

export function getUserByID(id, token) {
  return getById("/user", id, token);
}

