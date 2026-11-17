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
      } catch (_) {
        setUser(null);
      }
    } else {
      // Storage was wiped (e.g. 401 interceptor) — clear in-memory user too
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUser();
    // 'storage' fires in other tabs; 'laresa-auth-changed' fires in this tab
    const onAuthChange = () => loadUser();
    window.addEventListener('storage', onAuthChange);
    window.addEventListener('laresa-auth-changed', onAuthChange);
    return () => {
      window.removeEventListener('storage', onAuthChange);
      window.removeEventListener('laresa-auth-changed', onAuthChange);
    };
  }, []);

  const login = async (email, password) => {
    const { data } = await endpoints.auth.login({ email, password });
    localStorage.setItem('laresa_token', data.token);
    localStorage.setItem('laresa_user', JSON.stringify(data.data));
    setUser(data.data);
    window.dispatchEvent(new Event('laresa-auth-changed'));
    return data;
  };

  const signup = async (name, email, password, passwordConfirm) => {
    const { data } = await endpoints.auth.signup({ name, email, password, passwordConfirm });
    localStorage.setItem('laresa_token', data.token);
    localStorage.setItem('laresa_user', JSON.stringify(data.data));
    setUser(data.data);
    window.dispatchEvent(new Event('laresa-auth-changed'));
    return data;
  };

  const logout = () => {
    localStorage.removeItem('laresa_token');
    localStorage.removeItem('laresa_user');
    setUser(null);
    window.dispatchEvent(new Event('laresa-auth-changed'));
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
