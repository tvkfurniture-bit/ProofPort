import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { NotificationRecord, UserAccount, UserRole } from '../types';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: UserAccount | null;
  token: string | null;
  expiresAt: string | null;
  isAuthenticated: boolean;
  notifications: NotificationRecord[];
  unreadCount: number;
  login: (email: string, password: string, requireAdmin?: boolean) => Promise<UserAccount>;
  register: (payload: Record<string, unknown>) => Promise<{
    pendingApproval: boolean;
    message?: string;
    user: UserAccount;
  }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  updateLocalUser: (user: UserAccount) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function dashboardPathForRole(role?: UserRole): string {
  switch (role) {
    case 'CANDIDATE':
      return '/app/candidate';
    case 'EMPLOYER':
      return '/app/employer';
    case 'ASSESSOR':
      return '/app/assessor';
    case 'ADMIN':
      return '/app/admin';
    default:
      return '/';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Strictly in-memory session state — zero tokens in localStorage/sessionStorage/cookies
  const [user, setUser] = useState<UserAccount | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const { showToast } = useToast();

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.getMyNotifications(token);
      setNotifications(res.notifications || []);
    } catch {
      // Non-blocking notification fetch
    }
  }, [token]);

  useEffect(() => {
    if (!token || !expiresAt) return;
    refreshNotifications();

    const expiryMs = new Date(expiresAt).getTime() - Date.now();
    if (expiryMs <= 0) {
      setUser(null);
      setToken(null);
      setExpiresAt(null);
      setNotifications([]);
      return;
    }

    const timer = window.setTimeout(() => {
      setUser(null);
      setToken(null);
      setExpiresAt(null);
      setNotifications([]);
      showToast({
        type: 'warning',
        title: 'Session Expired',
        message: 'For security, your session expired. Please sign in again.'
      });
    }, expiryMs);

    return () => window.clearTimeout(timer);
  }, [token, expiresAt, refreshNotifications, showToast]);

  const login = async (email: string, password: string, requireAdmin = false) => {
    const res = await api.login({ email, password, requireAdmin });
    setUser(res.user);
    setToken(res.token);
    setExpiresAt(res.expiresAt);
    showToast({ type: 'success', title: 'Signed In', message: `Welcome back, ${res.user.fullName}` });
    return res.user;
  };

  const register = async (payload: Record<string, unknown>) => {
    const res = await api.register(payload);
    if (!res.pendingApproval && res.token) {
      setUser(res.user);
      setToken(res.token);
      setExpiresAt(res.expiresAt);
      showToast({ type: 'success', title: 'Account Created', message: 'Your ProofPort account is active.' });
    } else {
      showToast({
        type: 'info',
        title: 'Application Submitted',
        message: res.message || 'Pending administrator approval.'
      });
    }
    return {
      pendingApproval: res.pendingApproval,
      message: res.message,
      user: res.user
    };
  };

  const logout = async () => {
    const currentToken = token;
    setUser(null);
    setToken(null);
    setExpiresAt(null);
    setNotifications([]);
    if (currentToken) {
      try {
        await api.logout(currentToken);
      } catch {
        // Session cleared locally regardless of network error
      }
    }
    showToast({ type: 'info', title: 'Signed Out', message: 'Your session has been closed.' });
  };

  const refreshUser = async () => {
    if (!token) return;
    const res = await api.getMe(token);
    setUser(res.user);
  };

  const markNotificationRead = async (notifId: string) => {
    if (!token) return;
    await api.markNotificationRead(token, notifId);
    if (notifId === 'ALL') {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else {
      setNotifications((prev) => prev.map((n) => (n.notifId === notifId ? { ...n, read: true } : n)));
    }
  };

  const updateLocalUser = (nextUser: UserAccount) => {
    setUser(nextUser);
  };

  const unreadCount = notifications.filter((n) => n.read === false || n.read === 'FALSE').length;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        expiresAt,
        isAuthenticated: Boolean(user && token),
        notifications,
        unreadCount,
        login,
        register,
        logout,
        refreshUser,
        refreshNotifications,
        markNotificationRead,
        updateLocalUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
