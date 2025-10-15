import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';

// 임시 데이터 저장소 (실제로는 데이터베이스 사용)
const contentStore = new Map<string, any>();

// 컨텐츠 저장/업데이트
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { siteId, fieldName, content, timestamp } = body;

    if (!siteId || !fieldName || content === undefined) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '필수 필드가 누락되었습니다.'
      }, { status: 400 });
    }

    // API 키 검증 (실제로는 더 강력한 인증 필요)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    // 컨텐츠 저장
    const contentKey = `${siteId}:${fieldName}`;
    contentStore.set(contentKey, {
      content,
      timestamp,
      updatedAt: new Date().toISOString()
    });

    // 실제 웹사이트에 변경사항 전파 (웹훅 등 사용)
    await notifySiteUpdate(siteId, fieldName, content);

    return NextResponse.json<ApiResponse<{ success: boolean }>>({
      success: true,
      data: { success: true },
      message: '컨텐츠가 성공적으로 저장되었습니다.'
    });
  } catch (error) {
    console.error('컨텐츠 저장 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}

// 컨텐츠 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const siteId = searchParams.get('siteId');
    const fieldName = searchParams.get('fieldName');

    if (!siteId || !fieldName) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 ID와 필드명이 필요합니다.'
      }, { status: 400 });
    }

    const contentKey = `${siteId}:${fieldName}`;
    const content = contentStore.get(contentKey);

    if (!content) {
      return NextResponse.json<ApiResponse<{ content: string }>>({
        success: true,
        data: { content: '' },
        message: '컨텐츠를 찾을 수 없습니다.'
      });
    }

    return NextResponse.json<ApiResponse<{ content: string }>>({
      success: true,
      data: { content: content.content },
      message: '컨텐츠를 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('컨텐츠 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}

// 사이트 업데이트 알림 (웹훅 등으로 실제 사이트에 알림)
async function notifySiteUpdate(siteId: string, fieldName: string, content: string) {
  try {
    // 실제로는 각 사이트의 웹훅 URL로 POST 요청
    // 또는 실시간 업데이트를 위한 WebSocket 연결
    
    console.log(`사이트 ${siteId}의 ${fieldName} 필드가 업데이트되었습니다:`, content);
    
    // 예시: 웹훅 호출
    // const webhookUrl = getWebhookUrl(siteId);
    // if (webhookUrl) {
    //   await fetch(webhookUrl, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ fieldName, content, timestamp: new Date().toISOString() })
    //   });
    // }
  } catch (error) {
    console.error('사이트 업데이트 알림 오류:', error);
  }
}
