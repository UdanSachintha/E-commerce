
import {
  createContext,
  useEffect,
  useState,
   useCallback,
} from "react";

import {
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../services/authApi";

const normalizeAuthUser = (user) => ({
  ...user,
  authProvider: user.authProvider ?? "local",
});

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  // Check authentication when application starts
  const checkAuth = async () => {
    setLoading(true);
    setSessionError("");

    try {
      const data = await getCurrentUser();

      setUser(normalizeAuthUser(data.user));
    } catch (error) {
      setUser(null);

      if (error.response?.status !== 401) {
        setSessionError(
          "Unable to verify your session. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Login
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setUser(normalizeAuthUser(data.user));
    setSessionError("");

    return data;
  };

  // UPDATE AUTHENTICATED USER INFORMATION

const updateUser = (updatedUser) => {
  setUser((previousUser) => {
    if (!previousUser) {
      return previousUser;
    }

    if (
      String(previousUser.id) !==
      String(updatedUser.id)
    ) {
      return previousUser;
    }

    return {
      ...previousUser,
      ...updatedUser,
    };
  });
};

// CLEAR LOCAL AUTHENTICATION STATE

const clearSession = useCallback(() => {
  setUser(null);
  setSessionError(null);
}, []);

  // Logout
  const logout = async (onSuccess) => {
    const data = await logoutUser();

    onSuccess?.();
    setUser(null);
    setSessionError("null");

    return data;
  };

  const value = {
    user,
    loading,
    sessionError,
    checkAuth,
    login,
    logout,
    updateUser,
    clearSession,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
