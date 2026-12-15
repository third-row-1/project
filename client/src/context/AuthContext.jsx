import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // const [user, setUser] = useState(() => {
  //   return JSON.parse(localStorage.getItem("user")) || null;
  // });

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');

    if (!savedUser || savedUser === 'undefined') {
        return null;
    }

    return JSON.parse(savedUser);
});

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("user") &&
      !!localStorage.getItem("token");
  });

  function login(userData, tokenData) {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", tokenData);

    setUser(userData);
    setToken(tokenData);
    setIsAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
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
