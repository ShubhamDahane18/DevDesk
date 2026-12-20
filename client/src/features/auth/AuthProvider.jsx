import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  clearAccessPassword,
  getErrorMessage,
  setAccessPassword,
  verifyAccessPassword,
} from "../../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (password) => {
    setLoading(true);
    setError("");
    try {
      await verifyAccessPassword(password);
      setAccessPassword(password);
      setAuthenticated(true);
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAccessPassword();
    setAuthenticated(false);
    setError("");
  }, []);

  const value = useMemo(
    () => ({ authenticated, error, loading, login, logout }),
    [authenticated, error, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
