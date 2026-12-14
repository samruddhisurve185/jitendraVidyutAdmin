'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { registerLogoutHandler } from '@/data/auth';
import { removeData, setData } from '@/lib/storage';
import { axiosInstance } from '@/lib/utils';

const AuthContext = createContext(null);

const PUBLIC_ROUTES = [
  '/signin',
  '/signup',
  '/verify-email',
  '/reset-password',
  '/change-password',
  '/delete-user-profile',
  '/delete-partner-profile',
];

const isPublicPath = (pathname) =>
  PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

export const AuthProvider = ({ children }) => {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await axiosInstance.get('/auth/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      removeData('Somewhr_user');
      setUser(null);
      window.location.href = '/signin';
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/getauthuser');
      const freshUser = res.data.authUser;
      setUser(freshUser);
      setData('Somewhr_user', freshUser); 
      return freshUser;
    } catch (error) {
      console.error('Failed to refresh user:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    registerLogoutHandler(logout);
  }, [logout]);

  useEffect(() => {
    const initAuth = async () => {
      if (isPublicPath(pathname)) {
        setLoading(false);
        return;
      }

      const storedUser = localStorage.getItem('Somewhr_user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          localStorage.removeItem('Somewhr_user');
        }
        setLoading(false);

        refreshUser().catch(() => {});
      } else {
        try {
          await refreshUser();
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      }
    };

    initAuth();
  }, [pathname]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};