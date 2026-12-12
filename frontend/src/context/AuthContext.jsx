import { createContext, startTransition, useCallback, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { endpoints } from '../api/axios';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem('laresa_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  // User is read synchronously from localStorage, so auth is never "loading".
  const loading = false;

  useEffect(() => {
    // 'storage' fires in other tabs; 'laresa-auth-changed' fires in this tab.
    const onAuthChange = () => setUser(readStoredUser());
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

  /** Store fresh user data (and a new token, e.g. after a password change). */
  const updateUser = (userData, token) => {
    if (token) localStorage.setItem('laresa_token', token);
    if (userData) {
      localStorage.setItem('laresa_user', JSON.stringify(userData));
      setUser(userData);
    }
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('laresa_token');
    if (!token) return;
    try {
      const { data } = await endpoints.users.getMe();
      const userData = data.data;
      localStorage.setItem('laresa_user', JSON.stringify(userData));
      setUser(userData);
    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, updateUser, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/**
 * Sign out and go home in one transition, so protected pages don't
 * bounce to the sign-in screen on the way out.
 */
export function useSignOut() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return useCallback(() => {
    startTransition(() => {
      navigate('/', { replace: true });
      logout();
    });
  }, [logout, navigate]);
}
