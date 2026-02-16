'use client';

import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
} from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

/* =====================
   Types
===================== */
interface User {
  id: string;
  name: string;
  email: string;
  lastLogin?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

/* =====================
   Context
===================== */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* =====================
   Config
===================== */
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/* =====================
   Provider
===================== */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Axios global config
  axios.defaults.baseURL = API_URL;
  axios.defaults.withCredentials = true;

  /* =====================
     Load user on refresh
  ===================== */
  useEffect(() => {
    const loadUser = async () => {
      const token = Cookies.get('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        axios.defaults.headers.common.Authorization = `Bearer ${token}`;
        const res = await axios.get('/auth/me');
        setUser(res.data.user);
      } catch (err) {
        Cookies.remove('token');
        delete axios.defaults.headers.common.Authorization;
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  /* =====================
     Auth Actions
  ===================== */
  const register = async (name: string, email: string, password: string) => {
    const res = await axios.post('/auth/register', {
      name,
      email,
      password,
    });

    const { token, user } = res.data;

    Cookies.set('token', token, { expires: 7 });
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    setUser(user);
  };

  const login = async (email: string, password: string) => {
    const res = await axios.post('/auth/login', {
      email,
      password,
    });

    const { token, user } = res.data;

    Cookies.set('token', token, { expires: 7 });
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    setUser(user);
  };

  const logout = () => {
    Cookies.remove('token');
    delete axios.defaults.headers.common.Authorization;
    setUser(null);
  };

  /* =====================
     Provider Value
  ===================== */
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =====================
   Hook
===================== */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
