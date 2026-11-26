import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('cab_token');
      setUser(null);
      setInitializing(false);
    };
    window.addEventListener('cab:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cab:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('cab_token');
    if (!token) {
      setInitializing(false);
      return;
    }
    api.get('/auth/me')
      .then((response) => setUser(response.data))
      .catch(() => {
        localStorage.removeItem('cab_token');
        setUser(null);
      })
      .finally(() => setInitializing(false));
  }, []);

  const value = useMemo(() => ({
    user,
    initializing,
    login: (response) => {
      localStorage.setItem('cab_token', response.token);
      setUser(response.user);
    },
    logout: () => {
      localStorage.removeItem('cab_token');
      setUser(null);
    },
  }), [user, initializing]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
