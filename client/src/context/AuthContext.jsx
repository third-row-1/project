import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem('user')) || null;
    });

    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return !!localStorage.getItem('user');
    });

    function login(userData) {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
    }

    function logout() {
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
    }

    function updateUser(userData) {
        setUser(prevUser => {
            const updatedUser = {
                ...prevUser,
                ...userData
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            return updatedUser;
        });
    }

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            login,
            logout,
            updateUser
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
