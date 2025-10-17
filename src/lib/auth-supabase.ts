import { supabase } from './supabase';
import { User, UserSession } from '@/types';
import { registerMockToken } from './auth';

// Supabase 인증을 사용한 로그인 (하이브리드: Mock + Supabase DB)
export async function loginWithSupabase(email: string, password: string): Promise<UserSession | null> {
  try {
    // 먼저 실제 Supabase Auth 시도
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (data?.user && !error) {
      // 실제 Supabase 사용자 로그인 성공
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (userError || !userData) {
        console.error('사용자 정보 조회 오류:', userError);
        return null;
      }

      return {
        user: {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          role: userData.role,
          sites: [],
          isActive: userData.is_active,
          createdAt: new Date(userData.created_at),
          lastLoginAt: userData.last_login_at ? new Date(userData.last_login_at) : undefined,
        },
        token: data.session?.access_token || '',
        expiresAt: new Date(data.session?.expires_at || Date.now() + 24 * 60 * 60 * 1000)
      };
    }

    // 실제 Supabase 로그인 실패 시 Mock 사용자 시도 (개발/테스트용)
    console.log('Supabase 로그인 실패, Mock 사용자 시도:', error?.message);
    const mockUser = getMockUser(email, password);
    if (mockUser) {
      const token = 'mock-token-' + Date.now();
      const session = {
        user: mockUser,
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      };
      registerMockToken(token, session);
      return session;
    }

    return null;
  } catch (error) {
    console.error('로그인 처리 오류:', error);
    return null;
  }
}

// Mock 토큰 저장소 (토큰 -> 사용자 매핑)
const mockTokens = new Map<string, {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'daol' | 'client';
  isActive: boolean;
  createdAt: Date;
  lastLoginAt: Date;
  sites: string[];
}>();

// Mock 사용자 저장소 (메모리 기반)
const mockUsers: Array<{
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'daol' | 'client';
  isActive: boolean;
  createdAt: Date;
  lastLoginAt: Date;
  sites: string[];
}> = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'admin@daol.com',
    password: 'password',
    name: 'DAOL 관리자',
    role: 'daol',
    isActive: true,
    createdAt: new Date(),
    lastLoginAt: new Date(),
    sites: []
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    email: 'client1@example.com',
    password: 'password',
    name: '클라이언트 A',
    role: 'client',
    isActive: true,
    createdAt: new Date(),
    lastLoginAt: new Date(),
    sites: []
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    email: 'client2@example.com',
    password: 'password',
    name: '클라이언트 B',
    role: 'client',
    isActive: true,
    createdAt: new Date(),
    lastLoginAt: new Date(),
    sites: []
  },
  {
    id: '43fcac99-6cd7-46ba-88c2-20e4f2682e13',
    email: 'mhk@taekwondo.com',
    password: 'mhk123!@#',
    name: 'MHK 태권도 관리자',
    role: 'client',
    isActive: true,
    createdAt: new Date(),
    lastLoginAt: new Date(),
    sites: ['b080adcd-1283-4151-9b9f-21e3456812b4']
  }
];

// Mock 사용자 추가 함수
export function addMockUser(email: string, password: string, name: string, role: 'daol' | 'client'): User {
  const mockUserId = 'mock-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  const newUser = {
    id: mockUserId,
    email,
    password,
    name,
    role,
    isActive: true,
    createdAt: new Date(),
    lastLoginAt: new Date(),
    sites: []
  };
  
  mockUsers.push(newUser);
  
  return {
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
    sites: newUser.sites,
    isActive: newUser.isActive,
    createdAt: newUser.createdAt,
    lastLoginAt: newUser.lastLoginAt
  };
}

// 개발용 Mock 사용자 조회
function getMockUser(email: string, password: string): User | null {
  const user = mockUsers.find(u => u.email === email && u.password === password);
  return user ? {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    sites: user.sites,
    isActive: user.isActive,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  } : null;
}

// Mock 토큰 검증
export function verifyMockToken(token: string): UserSession | null {
  const mockUser = mockTokens.get(token);
  
  if (!mockUser) {
    return null;
  }
  
  return {
    user: {
      id: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      role: mockUser.role,
      sites: mockUser.sites,
      isActive: mockUser.isActive,
      createdAt: mockUser.createdAt,
      lastLoginAt: mockUser.lastLoginAt
    },
    token,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
  };
}

// 로그아웃
export async function logoutWithSupabase(): Promise<void> {
  await supabase.auth.signOut();
}

// 현재 사용자 정보 조회 (JWT 토큰에서)
export async function getCurrentUserFromToken(token: string): Promise<User | null> {
  try {
    // JWT 토큰을 사용하여 사용자 정보 조회
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !authUser) {
      console.error('토큰 검증 오류:', authError);
      return null;
    }

    // users 테이블에서 사용자 정보 조회
    const { data: userData, error } = await supabase
      .from('users')
      .select(`
        *,
        user_sites (
          site_id
        )
      `)
      .eq('id', authUser.id)
      .single();

    if (error || !userData) {
      console.error('사용자 정보 조회 오류:', error);
      return null;
    }

    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      sites: userData.user_sites?.map((us: any) => us.site_id) || [],
      isActive: userData.is_active,
      createdAt: new Date(userData.created_at),
      lastLoginAt: userData.last_login_at ? new Date(userData.last_login_at) : undefined,
    };
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error);
    return null;
  }
}

// 현재 사용자 정보 조회 (세션에서)
export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (!authUser) {
      return null;
    }

    // users 테이블에서 사용자 정보 조회
    const { data: userData, error } = await supabase
      .from('users')
      .select(`
        *,
        user_sites (
          site_id
        )
      `)
      .eq('id', authUser.id)
      .single();

    if (error || !userData) {
      console.error('사용자 정보 조회 오류:', error);
      return null;
    }

    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      sites: userData.user_sites?.map((us: any) => us.site_id) || [],
      isActive: userData.is_active,
      createdAt: new Date(userData.created_at),
      lastLoginAt: userData.last_login_at ? new Date(userData.last_login_at) : undefined,
    };
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error);
    return null;
  }
}

// 사용자가 사이트에 접근할 수 있는지 확인
export async function canAccessSite(userId: string, siteId: string): Promise<boolean> {
  try {
    // 사용자 역할 확인
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      return false;
    }

    // DAOL 관리자는 모든 사이트 접근 가능
    if (userData.role === 'daol') {
      return true;
    }

    // 클라이언트는 자신의 사이트만 접근 가능
    const { data: accessData, error: accessError } = await supabase
      .from('user_sites')
      .select('id')
      .eq('user_id', userId)
      .eq('site_id', siteId)
      .single();

    return !accessError && !!accessData;
  } catch (error) {
    console.error('사이트 접근 권한 확인 오류:', error);
    return false;
  }
}

// 사용자의 사이트 목록 조회
export async function getUserSites(userId: string): Promise<any[]> {
  try {
    // 사용자 역할 확인
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      return [];
    }

    let query = supabase
      .from('sites')
      .select('*')
      .order('created_at', { ascending: false });

    // DAOL 관리자가 아닌 경우 자신의 사이트만 조회
    if (userData.role !== 'daol') {
      query = query.eq('user_id', userId);
    }

    const { data: sites, error } = await query;

    if (error) {
      console.error('사이트 목록 조회 오류:', error);
      return [];
    }

    return sites || [];
  } catch (error) {
    console.error('사이트 목록 조회 오류:', error);
    return [];
  }
}

// 새 사용자 생성 (회원가입)
export async function createUserWithSupabase(
  email: string,
  password: string,
  name: string,
  role: 'daol' | 'client' = 'client'
): Promise<User | null> {
  try {
    // Supabase Auth에 사용자 생성
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError || !authData.user) {
      console.error('사용자 생성 오류:', authError);
      return null;
    }

    // 사용자 정보를 users 테이블에 저장
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        name,
        role,
        is_active: true,
      })
      .select()
      .single();

    if (userError || !userData) {
      console.error('사용자 정보 저장 오류:', userError);
      return null;
    }

    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      sites: [],
      isActive: userData.is_active,
      createdAt: new Date(userData.created_at),
    };
  } catch (error) {
    console.error('사용자 생성 오류:', error);
    return null;
  }
}
