import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, Media } from '@/types';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth-supabase';

// 미디어 업로드
export async function POST(request: NextRequest) {
  try {
    // 현재 사용자 정보 조회
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const siteId = formData.get('siteId') as string;

    if (!file) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일이 제공되지 않았습니다.'
      }, { status: 400 });
    }

    if (!siteId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID가 필요합니다.'
      }, { status: 400 });
    }

    // 파일 크기 제한 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일 크기는 10MB를 초과할 수 없습니다.'
      }, { status: 400 });
    }

    // 허용된 파일 타입
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '지원되지 않는 파일 형식입니다. (JPEG, PNG, GIF, WebP만 허용)'
      }, { status: 400 });
    }

    // 파일을 Supabase Storage에 업로드
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `sites/${siteId}/${fileName}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, file);

    if (uploadError) {
      console.error('파일 업로드 오류:', uploadError);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '파일 업로드에 실패했습니다.'
      }, { status: 500 });
    }

    // 파일 URL 생성
    const { data: urlData } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    // 데이터베이스에 미디어 정보 저장
    const { data: mediaData, error: dbError } = await supabase
      .from('media')
      .insert({
        site_id: siteId,
        filename: fileName,
        original_name: file.name,
        mime_type: file.type,
        size: file.size,
        url: urlData.publicUrl,
        alt_text: ''
      })
      .select()
      .single();

    if (dbError) {
      console.error('미디어 정보 저장 오류:', dbError);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어 정보를 저장할 수 없습니다.'
      }, { status: 500 });
    }

    // Media 타입에 맞게 데이터 변환
    const media: Media = {
      id: mediaData.id,
      siteId: mediaData.site_id,
      filename: mediaData.filename,
      originalName: mediaData.original_name,
      mimeType: mediaData.mime_type,
      size: mediaData.size,
      url: mediaData.url,
      alt: mediaData.alt_text,
      createdAt: new Date(mediaData.created_at)
    };

    return NextResponse.json<ApiResponse<Media>>({
      success: true,
      data: media,
      message: '파일이 성공적으로 업로드되었습니다.'
    });
  } catch (error) {
    console.error('미디어 업로드 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}

// 사이트의 미디어 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 현재 사용자 정보 조회
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const siteId = searchParams.get('siteId');

    if (!siteId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID가 필요합니다.'
      }, { status: 400 });
    }

    // 사이트에 대한 접근 권한 확인
    const { data: siteData, error: siteError } = await supabase
      .from('sites')
      .select('user_id')
      .eq('id', siteId)
      .single();

    if (siteError || !siteData) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트를 찾을 수 없습니다.'
      }, { status: 404 });
    }

    // 권한 확인 (DAOL 관리자이거나 사이트 소유자)
    if (user.role !== 'daol' && siteData.user_id !== user.id) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '해당 사이트에 접근할 권한이 없습니다.'
      }, { status: 403 });
    }

    // 미디어 목록 조회
    const { data: mediaList, error } = await supabase
      .from('media')
      .select('*')
      .eq('site_id', siteId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('미디어 목록 조회 오류:', error);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '미디어 목록을 조회할 수 없습니다.'
      }, { status: 500 });
    }

    // Media 타입에 맞게 데이터 변환
    const formattedMedia: Media[] = mediaList?.map(media => ({
      id: media.id,
      siteId: media.site_id,
      filename: media.filename,
      originalName: media.original_name,
      mimeType: media.mime_type,
      size: media.size,
      url: media.url,
      alt: media.alt_text,
      createdAt: new Date(media.created_at)
    })) || [];

    return NextResponse.json<ApiResponse<Media[]>>({
      success: true,
      data: formattedMedia,
      message: '미디어 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('미디어 목록 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
