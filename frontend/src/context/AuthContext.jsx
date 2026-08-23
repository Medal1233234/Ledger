import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginRequest, signupRequest } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Restore session from localStorage on first load.
  useEffect(() => {
    const storedToken = localStorage.getItem('todo_token');
    const storedUser = localStorage.getItem('todo_user');

    if (storedToken && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('todo_token');
        localStorage.removeItem('todo_user');
      }
    }

    setIsInitializing(false);
  }, []);

  const persistSession = (token, userData) => {
    localStorage.setItem('todo_token', token);
    localStorage.setItem('todo_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async ({ email, password }) => {
    const data = await loginRequest({ email, password });
    persistSession(data.token, data.user);
    return data.user;
  };

  const signup = async ({ name, email, password, confirmPassword }) => {
    const data = await signupRequest({ name, email, password, confirmPassword });
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('todo_token');
    localStorage.removeItem('todo_user');
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      signup,
      logout,
    }),
    [user, isInitializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
