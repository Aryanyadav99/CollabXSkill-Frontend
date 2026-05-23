import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = "collabxskill.auth.user";

const readStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const storeUser = (value) => {
  if (typeof window === "undefined") return;
  try {
    if (value) window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStoredUser());
  const [authLoading, setAuthLoading] = useState(true);
  const userEndpoints = ["/api/users/me", "/api/users/profile"];

  const setUserState = (value) => {
    setUser(value);
    storeUser(value);
  };

  const fetchCurrentUser = async () => {
    for (const endpoint of userEndpoints) {
      try {
        const response = await api.get(endpoint);
        setUserState(response.data);
        setAuthLoading(false);
        return response.data;
      } catch {
        // Try the next endpoint.
      }
    }

    const cachedUser = readStoredUser();
    if (cachedUser) {
      setUserState(cachedUser);
      setAuthLoading(false);
      return cachedUser;
    }

    setUserState(null);
    setAuthLoading(false);
    return null;
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (payload) => {
    const res = await api.post("/api/users/login", payload);
    const body = res?.data;

    // Handle nested response: { user: { id, email, ... } }
    const userData = body?.user || body;

    if (userData && (userData.id || userData.userId)) {
      setUserState(userData);
      setAuthLoading(false);
      return userData;
    }
    const current = await fetchCurrentUser();
    if (!current) {
      setUserState({ email: payload.email });
    }
    return current;
  };

  const register = async (payload) => {
    const response = await api.post("/api/users", payload);
    return response.data;
  };

  const verifyOtp = async (payload) => {
    const response = await api.post("/api/users/verify-otp", payload);
    const body = response?.data;

    // Handle nested response: { user: { id, email, ... } }
    const userData = body?.user || body;

    if (userData && (userData.id || userData.userId)) {
      setUserState(userData);
      setAuthLoading(false);
      return userData;
    }
    const current = await fetchCurrentUser();
    if (!current) {
      setUserState({ email: payload.email });
    }
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/api/users/logout");
    } catch {
      // Backend may not expose logout; still clear client state.
    } finally {
      setUserState(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      authLoading,
      login,
      register,
      verifyOtp,
      logout,
      fetchCurrentUser,
      isAuthenticated: Boolean(user),
    }),
    [user, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
