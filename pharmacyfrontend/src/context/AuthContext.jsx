import { createContext, useContext, useState } from "react";
import { authApi } from "../api/client";
import {
  AUTH_MODE_KEY,
  DEMO_SESSION_KEY,
  REAL_TOKEN_KEY,
  REAL_USER_KEY,
  authenticateDemoCredentials,
  clearAllSessionStorage,
  isDemoEmail,
  loadInitialSession,
  mapRoleIdToName,
  resolveRealSessionFromToken
} from "../utils/authSession";
import { resetDemoStore } from "../data/demoStore";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadInitialSession());

  const activateDemoSession = (email, password) => {
    const result = authenticateDemoCredentials(email, password);
    if (!result.valid) {
      throw new Error(result.error || "Invalid demo credentials.");
    }

    // Switching sessions always clears any previous demo or real state
    clearAllSessionStorage();
    resetDemoStore();

    localStorage.setItem(AUTH_MODE_KEY, "demo");
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(result.session));

    const next = {
      authMode: "demo",
      token: "",
      user: result.session.user
    };
    setSession(next);
    return next;
  };

  const loginDemo = async (email, password) => {
    return activateDemoSession(email, password);
  };

  const login = async (credentials) => {
    const trimmedEmail = String(credentials?.email || "").trim();
    const password = credentials?.password || "";

    // Route demo credentials strictly to Demo Mode (zero backend calls)
    if (isDemoEmail(trimmedEmail)) {
      return activateDemoSession(trimmedEmail, password);
    }

    // Real Mode authentication via existing backend API
    const response = await authApi.login({
      email: trimmedEmail,
      password
    });
    const data = response.data;
    const newToken = data?.token;

    if (!newToken) {
      throw new Error("No token returned by the server.");
    }

    const realSession = resolveRealSessionFromToken(
      newToken,
      { email: trimmedEmail },
      data
    );
    if (!realSession) {
      throw new Error("Authentication token is invalid or expired.");
    }

    // Clear any prior demo or real session before storing the real session
    clearAllSessionStorage();

    localStorage.setItem(AUTH_MODE_KEY, "real");
    localStorage.setItem(REAL_TOKEN_KEY, realSession.token);
    localStorage.setItem(REAL_USER_KEY, JSON.stringify(realSession.user));

    setSession(realSession);
    return realSession;
  };

  const logout = () => {
    clearAllSessionStorage();
    setSession({ authMode: null, token: "", user: null });
  };

  const authMode = session.authMode;
  const isDemoMode = authMode === "demo";
  const isRealMode = authMode === "real";
  const token = isRealMode ? session.token : "";
  const user = session.user;

  const isAuthenticated = Boolean(
    (isDemoMode && user) || (isRealMode && token && user)
  );

  const userRoleId = isAuthenticated && user?.roleId ? Number(user.roleId) : null;
  const roleName = isAuthenticated
    ? mapRoleIdToName(userRoleId) || user?.roleName || "User"
    : null;

  const value = {
    authMode,
    isDemoMode,
    isRealMode,
    token,
    user,
    roleId: userRoleId,
    role: userRoleId,
    roleName,
    isAuthenticated,
    isAdmin: isAuthenticated && userRoleId === 1,
    isStoreManager: isAuthenticated && userRoleId === 2,
    isPharmacist: isAuthenticated && userRoleId === 3,
    canDelete: isAuthenticated && userRoleId === 1,
    canManageUsers: isAuthenticated && userRoleId === 1,
    login,
    loginDemo,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook exported directly from context file
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
