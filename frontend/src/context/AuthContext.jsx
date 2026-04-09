import { createContext, useContext, useState, useEffect } from 'react';
import { api, endpoints } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = () => {
    const saved = localStorage.getItem('laresa_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (_) {}
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUser();
    const onStorage = () => loadUser();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = async (email, password) => {
    const { data } = await endpoints.auth.login({ email, password });
    localStorage.setItem('laresa_token', data.token);
    localStorage.setItem('laresa_user', JSON.stringify(data.data));
    setUser(data.data);
    return data;
  };

  const signup = async (name, email, password, passwordConfirm) => {
    const { data } = await endpoints.auth.signup({ name, email, password, passwordConfirm });
    localStorage.setItem('laresa_token', data.token);
    localStorage.setItem('laresa_user', JSON.stringify(data.data));
    setUser(data.data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('laresa_token');
    localStorage.removeItem('laresa_user');
    setUser(null);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('laresa_token');
    if (!token) return;
    try {
      const { data } = await endpoints.users.getMe();
      const userData = data.data;
      localStorage.setItem('laresa_user', JSON.stringify(userData));
      setUser(userData);
    } catch (_) {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
