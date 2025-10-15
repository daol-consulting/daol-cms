import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, UserSession } from '@/types';
import { loginWithSupabase } from '@/lib/auth-supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '이메일과 비밀번호가 필요합니다.'
      }, { status: 400 });
    }

    const session = await loginWithSupabase(email, password);

    if (!session) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '잘못된 이메일 또는 비밀번호입니다.'
      }, { status: 401 });
    }

    // 실제로는 httpOnly 쿠키로 설정
    const response = NextResponse.json<ApiResponse<UserSession>>({
      success: true,
      data: session,
      message: '로그인에 성공했습니다.'
    });

    // 토큰을 쿠키에 설정
    response.cookies.set('auth-token', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24시간
    });

    return response;
  } catch (error) {
    console.error('로그인 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
