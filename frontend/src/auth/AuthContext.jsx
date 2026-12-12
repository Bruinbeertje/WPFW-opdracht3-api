import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { resetCsrfToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined = nog niet gevraagd, null = niet ingelogd, object = ingelogd
  const [user, setUser] = useState(undefined);

  async function loadUser() {
    try {
      setUser(await authApi.getMe());
    } catch {
      setUser(null);
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function login(email, password) {
    await authApi.login(email, password);
    resetCsrfToken(); // na login is de oude CSRF-token niet meer geldig
    await loadUser();
  }

  async function register(email, password) {
    await authApi.register(email, password);
    await login(email, password);
  }

  async function logout() {
    await authApi.logout();
    resetCsrfToken(); // na logout is de oude CSRF-token niet meer geldig
    setUser(null);
  }

  const roles = user ? user.roles : [];
  const canEdit = roles.includes("Editor") || roles.includes("Admin");

  return (
    <AuthContext value={{ user, canEdit, login, register, logout }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
