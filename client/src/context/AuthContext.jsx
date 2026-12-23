import { createContext, useContext, useState } from "react";
import { logout as logoutFromServer } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {

    const savedUser = localStorage.getItem("user");

    if (!savedUser || savedUser === "undefined") {
      return null;
    }
    try {
      return JSON.parse(savedUser);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });


  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const isAuthenticated = !!user && !!token;

  function login(userData, tokenData) {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", tokenData);

    setUser(userData);
    setToken(tokenData);
  }

  function register(userData, tokenData) {
    login(userData, tokenData);
  }

  async function logout() {
    try {
      await logoutFromServer(token);
    } catch (err) {
      if (err.status !== 401) {
        console.error("Server logout failed:", err);
      }
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("token");

      setUser(null);
      setToken(null);
    }
  }


  function updateUser(userData) {
    setUser((prevUser) => {
      const updatedUser = {
        ...prevUser,
        ...userData,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return updatedUser;
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
