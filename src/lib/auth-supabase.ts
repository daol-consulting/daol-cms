import { supabase } from './supabase';
import { User, UserSession } from '@/types';

// Supabase 인증을 사용한 로그인
export async function loginWithSupabase(email: string, password: string): Promise<UserSession | null> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      console.error('로그인 오류:', error);
      return null;
    }

    // 사용자 정보 조회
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
        sites: [], // user_sites 테이블에서 조회
        isActive: userData.is_active,
        createdAt: new Date(userData.created_at),
        lastLoginAt: userData.last_login_at ? new Date(userData.last_login_at) : undefined,
      },
      token: data.session?.access_token || '',
      expiresAt: new Date(data.session?.expires_at || Date.now() + 24 * 60 * 60 * 1000)
    };
  } catch (error) {
    console.error('로그인 처리 오류:', error);
    return null;
  }
}

// 로그아웃
export async function logoutWithSupabase(): Promise<void> {
  await supabase.auth.signOut();
}

// 현재 사용자 정보 조회
export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (!authUser) {
      return null;
    }

    // 사용자 정보 조회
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
