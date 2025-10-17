'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/types';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth-supabase';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (resource: string, action: string) => boolean;
  canAccessSite: (siteId: string) => boolean;
  getAuthHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 사용자 정보 조회
  const refreshUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('사용자 정보 조회 오류:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // 로그인
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (result.success) {
        setUser(result.data.user);
        setToken(result.data.token);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('로그인 오류:', error);
      return false;
    }
  };

  // 로그아웃
  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('로그아웃 오류:', error);
    } finally {
      setUser(null);
      setToken(null);
    }
  };

  // 권한 확인
  const hasPermission = (resource: string, action: string): boolean => {
    if (!user) return false;

    // DAOL 계정은 모든 권한
    if (user.role === 'daol') {
      return true;
    }

    // 클라이언트 권한 확인
    const permissions = {
      sites: ['read', 'update'],
      media: ['create', 'read', 'update', 'delete'],
      settings: ['read', 'update']
    };

    return permissions[resource as keyof typeof permissions]?.includes(action) ?? false;
  };

  // 사이트 접근 권한 확인
  const canAccessSite = (siteId: string): boolean => {
    if (!user) return false;

    // DAOL 계정은 모든 사이트 접근 가능
    if (user.role === 'daol') {
      return true;
    }

    // 클라이언트는 자신의 사이트만 접근 가능
    return user.sites.includes(siteId);
  };

  // 인증 헤더 생성
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  };

  // 초기 로딩 시 사용자 정보 조회
  useEffect(() => {
    refreshUser();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    loading,
    login,
    logout,
    refreshUser,
    hasPermission,
    canAccessSite,
    getAuthHeaders,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
