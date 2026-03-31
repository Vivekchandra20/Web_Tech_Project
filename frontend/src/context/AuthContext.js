import { createContext, useCallback, useMemo, useState } from "react";
import { loginUser, registerUser } from "../services/api";

export const AuthContext = createContext(null);

const getStoredAuth = () => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  return {
    token,
    user: user ? JSON.parse(user) : null
  };
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(getStoredAuth);

  const setAuth = useCallback((payload) => {
    if (payload?.token) {
      localStorage.setItem("token", payload.token);
    }
    if (payload?.user) {
      localStorage.setItem("user", JSON.stringify(payload.user));
    }
    setAuthState({ token: payload.token, user: payload.user });
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthState({ token: null, user: null });
  }, []);

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      setAuth(data);
      return data;
    },
    [setAuth]
  );

  const login = useCallback(
    async (payload) => {
      const data = await loginUser(payload);
      setAuth(data);
      return data;
    },
    [setAuth]
  );

  const value = useMemo(
    () => ({
      token: authState.token,
      user: authState.user,
      register,
      login,
      logout: clearAuth
    }),
    [authState, register, login, clearAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
