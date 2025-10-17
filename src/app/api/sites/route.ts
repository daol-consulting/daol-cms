import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, Site } from '@/types';
import { supabase } from '@/lib/supabase';
import { withAuth, AuthenticatedRequest } from '@/lib/auth-middleware';

// 사이트 목록 조회
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const user = req.user;
    
    if (!user) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '인증이 필요합니다.'
      }, { status: 401 });
    }

    // Supabase에서 사이트 목록 조회
    let query = supabase
      .from('sites')
      .select(`
        *,
        user_sites (
          user_id
        )
      `)
      .order('created_at', { ascending: false });

    // DAOL 관리자가 아닌 경우 자신의 사이트만 조회
    if (user.role !== 'daol') {
      query = query.eq('user_id', user.id);
    }

    const { data: sites, error } = await query;

    if (error) {
      console.error('사이트 목록 조회 오류:', error);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 목록을 조회할 수 없습니다.'
      }, { status: 500 });
    }

    // Site 타입에 맞게 데이터 변환
    const formattedSites: Site[] = (sites || []).map(site => ({
      id: site.id,
      name: site.name,
      domain: site.domain,
      description: site.description,
      layout: site.layout || { type: 'template', templateId: 'default' },
      settings: site.settings || {
        seo: { title: '', description: '', keywords: [] },
        analytics: {},
        social: {},
        maintenance: { isMaintenanceMode: false }
      },
      createdAt: new Date(site.created_at),
      updatedAt: new Date(site.updated_at),
      userId: site.user_id
    }));

    return NextResponse.json<ApiResponse<Site[]>>({
      success: true,
      data: formattedSites,
      message: '사이트 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    console.error('사이트 목록 조회 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});

// 새 사이트 생성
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
    const { name, domain, description } = body;

    if (!name || !domain) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트 이름과 도메인은 필수입니다.'
      }, { status: 400 });
    }

    // Supabase에 새 사이트 생성
    const { data: newSite, error } = await supabase
      .from('sites')
      .insert({
        name,
        domain,
        description,
        user_id: user.id,
        layout: {
          type: 'template',
          templateId: 'default'
        },
        settings: {
          seo: {
            title: name,
            description: description || '',
            keywords: []
          },
          analytics: {},
          social: {},
          maintenance: { isMaintenanceMode: false }
        }
      })
      .select()
      .single();

    if (error) {
      console.error('사이트 생성 오류:', error);
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트를 생성할 수 없습니다.'
      }, { status: 500 });
    }

    // Site 타입에 맞게 데이터 변환
    const formattedSite: Site = {
      id: newSite.id,
      name: newSite.name,
      domain: newSite.domain,
      description: newSite.description,
      layout: newSite.layout,
      settings: newSite.settings,
      createdAt: new Date(newSite.created_at),
      updatedAt: new Date(newSite.updated_at),
      userId: newSite.user_id
    };

    return NextResponse.json<ApiResponse<Site>>({
      success: true,
      data: formattedSite,
      message: '사이트가 성공적으로 생성되었습니다.'
    }, { status: 201 });
  } catch (error) {
    console.error('사이트 생성 오류:', error);
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
