import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';
import { logout } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (token) {
      logout(token);
    }

    const response = NextResponse.json<ApiResponse<{ success: boolean }>>({
      success: true,
      data: { success: true },
      message: '로그아웃되었습니다.'
    });

    // 쿠키 삭제
    response.cookies.delete('auth-token');

    return response;
  } catch (error) {
    console.error('로그아웃 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
