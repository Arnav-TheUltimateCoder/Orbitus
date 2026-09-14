import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("orbitus_token"));
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem("orbitus_user")); }
    catch { return null; }
  });

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem("orbitus_token", newToken);
    localStorage.setItem("orbitus_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("orbitus_token");
    localStorage.removeItem("orbitus_user");
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    localStorage.setItem("orbitus_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
