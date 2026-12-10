import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";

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
    await loadUser();
  }

  async function register(email, password) {
    await authApi.register(email, password);
    await login(email, password);
  }

  async function logout() {
    await authApi.logout();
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
