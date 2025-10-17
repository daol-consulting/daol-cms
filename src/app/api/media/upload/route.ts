import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';
import { supabase } from '@/lib/supabase';
import { withAuth, AuthenticatedRequest } from '@/lib/auth-middleware';
import sharp from 'sharp';

// 이미지 업로드 API
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const user = req.user;
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const siteId = formData.get('siteId') as string;
    const category = formData.get('category') as string || 'general';

    if (!file) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일이 필요합니다.'
      }, { status: 400 });
    }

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

    // 파일 타입 검증
    if (!file.type.startsWith('image/')) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '이미지 파일만 업로드할 수 있습니다.'
      }, { status: 400 });
    }

    // 파일 크기 제한 (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일 크기는 10MB를 초과할 수 없습니다.'
      }, { status: 400 });
    }

    // 파일을 ArrayBuffer로 변환
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Sharp를 사용하여 WebP로 변환 (품질 50)
    const webpBuffer = await sharp(buffer)
      .webp({ quality: 50 })
      .toBuffer();

    // 고유한 파일명 생성
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileName = `${siteId}/${timestamp}-${randomString}.webp`;

    // Supabase Storage에 업로드
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('media')
      .upload(fileName, webpBuffer, {
        contentType: 'image/webp',
        upsert: false
      });

    if (uploadError) {
      console.error('파일 업로드 오류:', uploadError);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일 업로드에 실패했습니다.'
      }, { status: 500 });
    }

    // 공개 URL 생성
    const { data: urlData } = supabase.storage
      .from('media')
      .getPublicUrl(fileName);

    const publicUrl = urlData.publicUrl;

    // 데이터베이스에 미디어 정보 저장
    const { data: mediaData, error: mediaError } = await supabase
      .from('media')
      .insert({
        site_id: siteId,
        file_name: fileName,
        original_name: file.name,
        file_size: webpBuffer.length,
        mime_type: 'image/webp',
        file_url: publicUrl,
        category: category,
        alt_text: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (mediaError) {
      console.error('미디어 정보 저장 오류:', mediaError);
      // 업로드된 파일 삭제
      await supabase.storage.from('media').remove([fileName]);
      
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어 정보 저장에 실패했습니다.'
      }, { status: 500 });
    }

    return NextResponse.json<ApiResponse<any>>({
      success: true,
      data: {
        id: mediaData.id,
        fileName: fileName,
        originalName: file.name,
        fileSize: webpBuffer.length,
        mimeType: 'image/webp',
        fileUrl: publicUrl,
        category: category,
        altText: '',
        createdAt: mediaData.created_at
      },
      message: '이미지가 성공적으로 업로드되었습니다.'
    }, { status: 201 });

  } catch (error) {
    console.error('이미지 업로드 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
