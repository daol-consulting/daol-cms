import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 공개 API: 사이트의 콘텐츠 조회 (Vercel 사이트에서 사용)
export async function GET(
  request: NextRequest,
  { params }: { params: { siteId: string } }
) {
  try {
    const siteId = params.siteId;

    if (!siteId) {
      return NextResponse.json({
        success: false,
        error: '사이트 ID가 필요합니다.'
      }, { status: 400 });
    }

    // 사이트가 존재하는지 확인
    console.log('사이트 조회 시도:', siteId);
    const { data: site, error: siteError } = await supabase
      .from('sites')
      .select('id, name, domain')
      .eq('id', siteId)
      .single();

    console.log('사이트 조회 결과:', { site, siteError });

    if (siteError || !site) {
      return NextResponse.json({
        success: false,
        error: `사이트를 찾을 수 없습니다: ${siteError?.message || 'Unknown error'}`
      }, { status: 404 });
    }

    // 사이트의 모든 콘텐츠 조회
    const { data: content, error: contentError } = await supabase
      .from('content')
      .select('field_name, field_type, content')
      .eq('site_id', siteId)
      .order('created_at', { ascending: true });

    if (contentError) {
      console.error('콘텐츠 조회 오류:', contentError);
      return NextResponse.json({
        success: false,
        error: '콘텐츠를 조회할 수 없습니다.'
      }, { status: 500 });
    }

    // 콘텐츠를 객체 형태로 변환 (field_name을 키로 사용)
    const contentMap: Record<string, any> = {};
    content?.forEach(item => {
      contentMap[item.field_name] = {
        type: item.field_type,
        content: item.content
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        site: {
          id: site.id,
          name: site.name,
          domain: site.domain
        },
        content: contentMap
      },
      message: '콘텐츠를 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('공개 콘텐츠 API 오류:', error);
    return NextResponse.json({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
