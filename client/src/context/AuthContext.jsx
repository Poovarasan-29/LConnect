import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { clearAuthToken, setAuthToken, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const wasAuthenticatedRef = useRef(false);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      const currentUser = response.data?.data?.user || null;
      setUser(currentUser);
      wasAuthenticatedRef.current = Boolean(currentUser);
      return currentUser;
    } catch {
      clearAuthToken();
      setUser(null);
      wasAuthenticatedRef.current = false;
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    setUnauthorizedHandler(({ message }) => {
      if (wasAuthenticatedRef.current) {
        toast.error(message || 'Your session has expired. Please sign in again.');
      }
      clearAuthToken();
      wasAuthenticatedRef.current = false;
      setUser(null);
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const signup = useCallback(async (payload) => {
    const response = await api.post('/auth/signup', payload);
    const createdUser = response.data?.data?.user || null;
    if (response.data?.data?.token) setAuthToken(response.data.data.token);
    setUser(createdUser);
    wasAuthenticatedRef.current = Boolean(createdUser);
    return createdUser;
  }, []);

  const login = useCallback(async (payload) => {
    const response = await api.post('/auth/login', payload);
    const loggedInUser = response.data?.data?.user || null;
    if (response.data?.data?.token) setAuthToken(response.data.data.token);
    setUser(loggedInUser);
    wasAuthenticatedRef.current = Boolean(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuthToken();
      wasAuthenticatedRef.current = false;
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      signup,
      login,
      logout,
      refreshUser,
    }),
    [user, loading, signup, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
