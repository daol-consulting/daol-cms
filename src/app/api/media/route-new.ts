import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';
import { supabase } from '@/lib/supabase';
import { withAuth, AuthenticatedRequest } from '@/lib/auth-middleware';

// 미디어 목록 조회
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const user = req.user;
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get('siteId');
    const category = searchParams.get('category');

    if (!siteId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID가 필요합니다.'
      }, { status: 400 });
    }

    // 사용자가 해당 사이트에 접근 권한이 있는지 확인
    if (user.role !== 'daol') {
      const { data: siteAccess } = await supabase
        .from('sites')
        .select('id')
        .eq('id', siteId)
        .eq('user_id', user.id)
        .single();

      if (!siteAccess) {
        return NextResponse.json<ApiResponse<never>>({
          success: false,
          error: '해당 사이트에 접근 권한이 없습니다.'
        }, { status: 403 });
      }
    }

    // 미디어 목록 조회 (카테고리 필터링 포함)
    let query = supabase
      .from('media')
      .select('*')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data: media, error } = await query;

    if (error) {
      console.error('미디어 목록 조회 오류:', error);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어 목록을 조회할 수 없습니다.'
      }, { status: 500 });
    }

    return NextResponse.json<ApiResponse<any[]>>({
      success: true,
      data: media || [],
      message: '미디어 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('미디어 목록 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
