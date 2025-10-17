import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';
import { supabase } from '@/lib/supabase';
import { withAuth, AuthenticatedRequest } from '@/lib/auth-middleware';

// 미디어 삭제
export const DELETE = withAuth(async (
  req: AuthenticatedRequest,
  { params }: { params: { mediaId: string } }
) => {
  try {
    const user = req.user;
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const mediaId = params.mediaId;

    // 미디어 정보 조회
    const { data: media, error: fetchError } = await supabase
      .from('media')
      .select('*, sites!inner(user_id)')
      .eq('id', mediaId)
      .single();

    if (fetchError || !media) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어를 찾을 수 없습니다.'
      }, { status: 404 });
    }

    // 사용자가 해당 사이트에 접근 권한이 있는지 확인
    if (user.role !== 'daol' && media.sites.user_id !== user.id) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '해당 미디어에 접근 권한이 없습니다.'
      }, { status: 403 });
    }

    // Supabase Storage에서 파일 삭제
    const { error: storageError } = await supabase.storage
      .from('media')
      .remove([media.file_name]);

    if (storageError) {
      console.error('파일 삭제 오류:', storageError);
      // Storage 삭제 실패해도 DB는 삭제 진행
    }

    // 데이터베이스에서 미디어 정보 삭제
    const { error: deleteError } = await supabase
      .from('media')
      .delete()
      .eq('id', mediaId);

    if (deleteError) {
      console.error('미디어 삭제 오류:', deleteError);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어 삭제에 실패했습니다.'
      }, { status: 500 });
    }

    return NextResponse.json<ApiResponse<never>>({
      success: true,
      message: '미디어가 성공적으로 삭제되었습니다.'
    });
  } catch (error) {
    console.error('미디어 삭제 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
