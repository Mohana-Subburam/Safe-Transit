import React, { createContext, useState, useContext } from "react";
import { saveToken, saveUser, clearAuth, getToken, getUser } from "../utils/tokenHelper";
import { ROLE_DASHBOARD_MAP } from "../utils/Appconstants";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getToken());  // ← lazy init
  const [user,  setUser]  = useState(() => getUser());   // ← lazy init

  const login = (loginResponse) => {
    const { token, role, email, name, userId } = loginResponse;
    saveToken(token);
    saveUser({ role, email, name, userId });
    setToken(token);
    setUser({ role, email, name, userId });
  };

  const logout = () => {
    clearAuth();
    setToken(null);
    setUser(null);
  };

  const getDashboardPath = () => {
    if (!user?.role) return "/login";
    return ROLE_DASHBOARD_MAP[user.role] || "/login";
  };

  const hasRole = (...roles) => roles.includes(user?.role);

  return (
    <AuthContext.Provider value={{ token, user, login, logout, getDashboardPath, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};