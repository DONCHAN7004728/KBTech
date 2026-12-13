import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getCurrentUser, isAuthenticated, login, logout } from "../Actions/LoginAction.js";
import { register } from "../Actions/SignUpAction.js";
import { saveTokens } from "../Actions/api.js";

const AuthContext = createContext(null);

function getStoredUser() {
  if (!isAuthenticated()) return null;

  const storedUser =
    localStorage.getItem("upolobdhi-user") || sessionStorage.getItem("upolobdhi-user");
  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser);
  } catch {
    logout();
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const signIn = useCallback(async ({ email, password, remember }) => {
    await login(email, password, remember);
    const currentUser = await getCurrentUser();
    const storage = localStorage.getItem("access_token") ? localStorage : sessionStorage;
    const otherStorage = storage === localStorage ? sessionStorage : localStorage;
    storage.setItem("upolobdhi-user", JSON.stringify(currentUser));
    otherStorage.removeItem("upolobdhi-user");
    setUser(currentUser);
    return currentUser;
  }, []);

  const signUp = useCallback(async ({ name, email, password, remember = true }) => {
    const response = await register(name, email, password);
    saveTokens(response, remember);
    const currentUser = response.user || (await getCurrentUser());
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;
    storage.setItem("upolobdhi-user", JSON.stringify(currentUser));
    otherStorage.removeItem("upolobdhi-user");
    setUser(currentUser);
    return currentUser;
  }, []);

  const signOut = useCallback(() => {
    logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, signIn, signUp, signOut }),
    [user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
