import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('orgaflow_token');
    if (token) {
      api.getProfile()
        .then((res) => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('orgaflow_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('orgaflow_token', res.data.token);
    setUser(res.data.user);
    return res;
  };

  const register = async (data) => {
    const res = await api.register(data);
    localStorage.setItem('orgaflow_token', res.data.token);
    setUser(res.data.user);
    return res;
  };

  const googleLogin = async (credential) => {
    const res = await api.googleAuth(credential);
    localStorage.setItem('orgaflow_token', res.data.token);
    setUser(res.data.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('orgaflow_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
