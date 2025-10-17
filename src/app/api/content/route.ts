import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';
import { supabase } from '@/lib/supabase';
import { withAuth, AuthenticatedRequest } from '@/lib/auth-middleware';

// 사이트의 콘텐츠 조회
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

    // 사이트의 모든 콘텐츠 조회
    const { data: content, error } = await supabase
      .from('content')
      .select('*')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('콘텐츠 조회 오류:', error);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '콘텐츠를 조회할 수 없습니다.'
      }, { status: 500 });
    }

    return NextResponse.json<ApiResponse<any[]>>({
      success: true,
      data: content || [],
      message: '콘텐츠를 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('콘텐츠 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});

// 새로운 콘텐츠 생성 또는 기존 콘텐츠 업데이트
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const user = req.user;
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const body = await req.json();
    const { siteId, fieldName, fieldType, content, fieldLabel } = body;

    if (!siteId || !fieldName || !fieldType) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID, 필드명, 필드 타입이 필요합니다.'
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

    // 기존 콘텐츠가 있는지 확인
    const { data: existingContent } = await supabase
      .from('content')
      .select('id')
      .eq('site_id', siteId)
      .eq('field_name', fieldName)
      .single();

    let result;
    if (existingContent) {
      // 기존 콘텐츠 업데이트
      const { data, error } = await supabase
        .from('content')
        .update({
          content,
          field_label: fieldLabel,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingContent.id)
        .select()
        .single();

      if (error) {
        console.error('콘텐츠 업데이트 오류:', error);
        return NextResponse.json<ApiResponse<never>>({
          success: false,
          error: '콘텐츠를 업데이트할 수 없습니다.'
        }, { status: 500 });
      }
      result = data;
    } else {
      // 새로운 콘텐츠 생성
      const insertData = {
        site_id: siteId,
        field_name: fieldName,
        field_type: fieldType,
        field_label: fieldLabel,
        content,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      console.log('콘텐츠 생성 시도:', insertData);
      
      const { data, error } = await supabase
        .from('content')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('콘텐츠 생성 오류:', error);
        return NextResponse.json<ApiResponse<never>>({
          success: false,
          error: `콘텐츠를 생성할 수 없습니다: ${error.message}`
        }, { status: 500 });
      }
      result = data;
    }

    return NextResponse.json<ApiResponse<any>>({
      success: true,
      data: result,
      message: existingContent ? '콘텐츠가 성공적으로 업데이트되었습니다.' : '콘텐츠가 성공적으로 생성되었습니다.'
    }, { status: existingContent ? 200 : 201 });
  } catch (error) {
    console.error('콘텐츠 처리 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});