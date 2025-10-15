import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, Media } from '@/types';

// 임시 미디어 저장소 (실제로는 파일 시스템이나 클라우드 스토리지 사용)
const mediaStore: Media[] = [];

// 미디어 업로드
export async function POST(request: NextRequest) {
  try {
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

    // 실제로는 파일을 서버나 클라우드 스토리지에 저장
    // 여기서는 시뮬레이션
    const fileId = Date.now().toString();
    const fileUrl = `/uploads/${fileId}_${file.name}`;
    
    const media: Media = {
      id: fileId,
      siteId,
      filename: file.name,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      url: fileUrl,
      alt: '',
      createdAt: new Date()
    };

    mediaStore.push(media);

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
    const { searchParams } = new URL(request.url);
    const siteId = searchParams.get('siteId');

    if (!siteId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID가 필요합니다.'
      }, { status: 400 });
    }

    const siteMedia = mediaStore.filter(media => media.siteId === siteId);

    return NextResponse.json<ApiResponse<Media[]>>({
      success: true,
      data: siteMedia,
      message: '미디어 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
