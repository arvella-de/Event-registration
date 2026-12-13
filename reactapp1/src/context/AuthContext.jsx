import { createContext, useContext, useMemo, useState } from "react";
import { getToken, setToken } from "../api";

const USER_KEY = "school_events_user";

const AuthContext = createContext(null);

// Reads the saved user once so a page refresh keeps the session alive.
function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [token, setTokenState] = useState(() => getToken());

  // Called after a successful login with the JWT + user from the API.
  function login(nextToken, nextUser) {
    setToken(nextToken);
    setTokenState(nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    setToken(null);
    setTokenState(null);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === "admin",
      login,
      logout,
    }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return context;
}
