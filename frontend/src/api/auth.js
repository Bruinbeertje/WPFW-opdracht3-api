import { apiRequest } from "./client";

export function getMe() {
  return apiRequest("/auth/me");
}

export function login(email, password) {
  return apiRequest("/auth/login", "POST", { email, password });
}

export function register(email, password) {
  return apiRequest("/auth/register", "POST", { email, password });
}

export function logout() {
  return apiRequest("/auth/logout", "POST");
}
