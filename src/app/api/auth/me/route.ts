import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, User } from '@/types';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const session = verifyToken(token);

    if (!session) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '유효하지 않은 토큰입니다.'
      }, { status: 401 });
    }

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: session.user,
      message: '사용자 정보를 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
