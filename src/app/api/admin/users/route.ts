import { NextResponse } from 'next/server';
import { ApiResponse, User } from '@/types';
import { withPermission, AuthenticatedRequest } from '@/lib/auth-middleware';
import { getAllUsers, createUser } from '@/lib/auth';

// 모든 사용자 조회 (DAOL 관리자만)
export const GET = withPermission('users', 'read', async (req: AuthenticatedRequest) => {
  try {
    const users = getAllUsers();

    return NextResponse.json<ApiResponse<User[]>>({
      success: true,
      data: users,
      message: '사용자 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});

// 새 사용자 생성 (DAOL 관리자만)
export const POST = withPermission('users', 'create', async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json();
    const { name, email, role, sites } = body;

    if (!name || !email || !role) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '필수 필드가 누락되었습니다.'
      }, { status: 400 });
    }

    const newUser = createUser({
      name,
      email,
      role,
      sites: sites || [],
      isActive: true
    });

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: newUser,
      message: '사용자가 성공적으로 생성되었습니다.'
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
