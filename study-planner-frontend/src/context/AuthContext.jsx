// Manages the login session and shares authentication state across the app.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setUnauthorizedHandler } from "../services/api";

const STORAGE_KEY = "studyPlannerAuth";

// Only used in this file; other files use the useAuth() hook.
const AuthContext = createContext(null);

// Reads the "exp" (expiry) field from the JWT payload. Returns milliseconds.
// Decoding the payload is only for the session timer; the API verifies the token signature.
const getTokenExpiry = (token) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return exp ? exp * 1000 : null;
  } catch {
    return null;
  }
};

const isExpired = (token) => {
  const expiry = getTokenExpiry(token);
  return expiry !== null && expiry <= Date.now();
};

// Loads a saved session, ignoring broken or expired data.
const readStoredAuth = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.token && !isExpired(saved.token)) return saved;
  } catch {
    // ignore broken data
  }
  localStorage.removeItem(STORAGE_KEY);
  return null;
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);
  const [sessionMessage, setSessionMessage] = useState("");

  const login = useCallback(({ token, username }) => {
    const session = { token, username };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setSessionMessage("");
    setAuth(session);
  }, []);

  const logout = useCallback((message = "") => {
    localStorage.removeItem(STORAGE_KEY);
    setSessionMessage(message);
    setAuth(null);
  }, []);

  // If the API answers 401 (token expired or invalid), log out.
  useEffect(() => {
    setUnauthorizedHandler(() =>
      logout("Your session has expired. Please log in again.")
    );
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Log out automatically at the moment the token expires.
  useEffect(() => {
    const expiry = auth?.token ? getTokenExpiry(auth.token) : null;
    if (!expiry) return undefined;
    const timer = setTimeout(
      () => logout("Your session has expired. Please log in again."),
      Math.max(expiry - Date.now(), 0)
    );
    return () => clearTimeout(timer);
  }, [auth, logout]);

  const value = useMemo(
    () => ({
      token: auth?.token ?? null,
      username: auth?.username ?? "",
      isLoggedIn: Boolean(auth?.token),
      login,
      logout,
      sessionMessage,
    }),
    [auth, login, logout, sessionMessage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
