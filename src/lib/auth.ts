import { User, UserSession, ROLE_PERMISSIONS } from '@/types';

// 임시 사용자 데이터 (실제로는 데이터베이스 사용)
const mockUsers: User[] = [
  {
    id: 'daol-admin',
    email: 'admin@daol.com',
    name: 'DAOL 관리자',
    role: 'daol',
    sites: [], // DAOL 계정은 모든 사이트 접근 가능
    isActive: true,
    createdAt: new Date('2024-01-01'),
    lastLoginAt: new Date()
  },
  {
    id: 'client-1',
    email: 'client1@example.com',
    name: '클라이언트 A',
    role: 'client',
    sites: ['1'], // 특정 사이트만 접근 가능
    isActive: true,
    createdAt: new Date('2024-01-15'),
    lastLoginAt: new Date()
  },
  {
    id: 'client-2',
    email: 'client2@example.com',
    name: '클라이언트 B',
    role: 'client',
    sites: ['2'], // 다른 사이트 접근 가능
    isActive: true,
    createdAt: new Date('2024-01-20'),
    lastLoginAt: new Date()
  }
];

// 세션 저장소 (실제로는 Redis나 데이터베이스 사용)
const sessions = new Map<string, UserSession>();

// 로그인 함수
export async function login(email: string, password: string): Promise<UserSession | null> {
  // 실제로는 비밀번호 해싱 검증 필요
  const user = mockUsers.find(u => u.email === email && u.isActive);
  
  if (!user) {
    return null;
  }

  // 세션 생성
  const token = generateToken();
  const session: UserSession = {
    user,
    token,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24시간
  };

  sessions.set(token, session);
  
  // 마지막 로그인 시간 업데이트
  user.lastLoginAt = new Date();
  
  return session;
}

// Mock 토큰 저장소 (auth-supabase.ts와 공유)
const mockTokens = new Map<string, UserSession>();

// Mock 토큰 등록 함수
export function registerMockToken(token: string, session: UserSession): void {
  mockTokens.set(token, session);
}

// 토큰 검증 함수 (하이브리드: Mock + Supabase JWT)
export async function verifyToken(token: string): Promise<UserSession | null> {
  // Mock 토큰 처리 (개발/테스트용)
  if (token.startsWith('mock-token-')) {
    const mockSession = mockTokens.get(token);
    if (mockSession) {
      return mockSession;
    }
    
    // Mock 토큰이 저장소에 없으면 기본 admin 사용자 반환
    const adminUser: User = {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'admin@daol.com',
      name: 'DAOL 관리자',
      role: 'daol',
      sites: [],
      isActive: true,
      createdAt: new Date(),
      lastLoginAt: new Date()
    };
    
    return {
      user: adminUser,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
  }

  // 실제 Supabase JWT 토큰 검증
  try {
    const { getCurrentUserFromToken } = await import('./auth-supabase');
    const user = await getCurrentUserFromToken(token);
    
    if (!user) {
      return null;
    }
    
    return {
      user,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24시간
    };
  } catch (error) {
    console.error('토큰 검증 오류:', error);
    return null;
  }
}

// 로그아웃 함수
export function logout(token: string): void {
  sessions.delete(token);
}

// 사용자 권한 확인 함수
export function hasPermission(user: User, resource: string, action: string): boolean {
  const permissions = ROLE_PERMISSIONS[user.role];
  const permission = permissions.find(p => p.resource === resource);
  
  return permission?.actions.includes(action as any) ?? false;
}

// 사용자가 사이트에 접근할 수 있는지 확인
export function canAccessSite(user: User, siteId: string): boolean {
  // DAOL 계정은 모든 사이트 접근 가능
  if (user.role === 'daol') {
    return true;
  }
  
  // 클라이언트는 자신의 사이트만 접근 가능
  return user.sites.includes(siteId);
}

// 사용자의 접근 가능한 사이트 필터링
export function filterUserSites(user: User, sites: any[]): any[] {
  if (user.role === 'daol') {
    return sites; // DAOL은 모든 사이트 접근 가능
  }
  
  return sites.filter(site => user.sites.includes(site.id));
}

// 토큰 생성 함수
function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// 모든 사용자 조회 (DAOL 관리자용)
export function getAllUsers(): User[] {
  return mockUsers;
}

// 사용자 생성 (DAOL 관리자용)
export function createUser(userData: Omit<User, 'id' | 'createdAt' | 'lastLoginAt'>): User {
  const newUser: User = {
    ...userData,
    id: `user-${Date.now()}`,
    createdAt: new Date(),
  };
  
  mockUsers.push(newUser);
  return newUser;
}

// 사용자 정보 업데이트
export function updateUser(userId: string, updates: Partial<User>): User | null {
  const userIndex = mockUsers.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return null;
  }
  
  mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
  return mockUsers[userIndex];
}
