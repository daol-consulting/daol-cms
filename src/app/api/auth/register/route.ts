import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, User } from '@/types';
import { createUserWithSupabase } from '@/lib/auth-supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role = 'client' } = body;

    // 필수 필드 검증
    if (!email || !password || !name) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '이메일, 비밀번호, 이름이 모두 필요합니다.'
      }, { status: 400 });
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '올바른 이메일 형식이 아닙니다.'
      }, { status: 400 });
    }

    // 비밀번호 길이 검증
    if (password.length < 6) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '비밀번호는 최소 6자 이상이어야 합니다.'
      }, { status: 400 });
    }

    // 사용자 생성
    const user = await createUserWithSupabase(email, password, name, role);

    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '회원가입에 실패했습니다. 이미 존재하는 이메일일 수 있습니다.'
      }, { status: 400 });
    }

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
      message: '회원가입이 완료되었습니다.'
    }, { status: 201 });

  } catch (error) {
    console.error('회원가입 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
