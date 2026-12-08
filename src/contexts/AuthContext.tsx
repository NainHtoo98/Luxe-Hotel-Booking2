import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';
import { api, AdminStatus } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  adminStatus: AdminStatus | null;
  refreshAdminStatus: () => Promise<AdminStatus | null>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, fullName: string, password: string, phone?: string) => Promise<void>;
  setupAdminPassword: (password: string) => Promise<void>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => void;
  quickLoginCustomer: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);

  useEffect(() => {
    api.setAuthToken(token);
  }, [token]);

  const refreshAdminStatus = useCallback(async () => {
    try {
      const status = await api.getAdminStatus();
      setAdminStatus(status);
      return status;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshAdminStatus();
  }, [refreshAdminStatus]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(email, password);
      api.setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, fullName: string, password: string, phone?: string) => {
    setIsLoading(true);
    try {
      const res = await api.register({ email, full_name: fullName, phone, password });
      api.setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const setupAdminPassword = async (password: string) => {
    setIsLoading(true);
    try {
      const res = await api.setupAdminPassword(password);
      api.setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
      await refreshAdminStatus();
    } finally {
      setIsLoading(false);
    }
  };

  const changeAdminPassword = async (currentPassword: string, newPassword: string) => {
    setIsLoading(true);
    try {
      await api.changeAdminPassword(currentPassword, newPassword);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.setAuthToken(null);
    setUser(null);
    setToken(null);
  };

  const quickLoginCustomer = async () => {
    setIsLoading(true);
    try {
      const res = await api.demoCustomerLogin();
      api.setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        adminStatus,
        refreshAdminStatus,
        login,
        register,
        setupAdminPassword,
        changeAdminPassword,
        logout,
        quickLoginCustomer
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
