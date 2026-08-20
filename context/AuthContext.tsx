'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiClient, UserProfile, setMemoryAccessToken } from '@/lib/api-client';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: unknown) => Promise<UserProfile>;
  register: (payload: unknown) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const initialRefreshAttempted = useRef<boolean>(false);

  const refreshSession = useCallback(async (): Promise<UserProfile | null> => {
    try {
      setIsLoading(true);
      const res = await apiClient.refresh();
      setMemoryAccessToken(res.accessToken);
      setCurrentUser(res.user);
      return res.user;
    } catch {
      setMemoryAccessToken(null);
      setCurrentUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialRefreshAttempted.current) {
      initialRefreshAttempted.current = true;
      refreshSession();
    }
  }, [refreshSession]);

  const login = async (credentials: unknown): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const res = await apiClient.login(credentials);
      setMemoryAccessToken(res.accessToken);
      setCurrentUser(res.user);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: unknown): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const res = await apiClient.register(payload);
      setMemoryAccessToken(res.accessToken);
      setCurrentUser(res.user);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await apiClient.logout();
    } catch {
      // Ignore logout network errors
    } finally {
      setMemoryAccessToken(null);
      setCurrentUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
