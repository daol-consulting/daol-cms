import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, Site } from '@/types';
import { withPermission, AuthenticatedRequest } from '@/lib/auth-middleware';

// 임시 데이터 (실제로는 데이터베이스에서 가져올 예정)
const mockSites: Site[] = [
  {
    id: '1',
    name: '클라이언트 A 사이트',
    domain: 'client-a.daol.com',
    description: '첫 번째 클라이언트 사이트',
    layout: {
      type: 'custom',
      customLayout: {
        sections: [
          {
            id: 'header',
            type: 'header',
            content: { logo: '', navigation: [] },
            position: 1,
            visible: true
          },
          {
            id: 'hero',
            type: 'hero',
            content: { title: '', subtitle: '', backgroundImage: '' },
            position: 2,
            visible: true
          }
        ],
        styles: {
          primaryColor: '#3B82F6',
          secondaryColor: '#1E40AF',
          fontFamily: 'Inter'
        }
      }
    },
    settings: {
      seo: {
        title: '클라이언트 A 사이트',
        description: '클라이언트 A의 웹사이트',
        keywords: ['웹사이트', '클라이언트']
      },
      analytics: {},
      social: {},
      maintenance: { isMaintenanceMode: false }
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: 'user1'
  }
];

// 사이트 목록 조회
export const GET = withPermission('sites', 'read', async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    
    if (!userId || userId !== req.user?.id) {
      return NextResponse.json<ApiResponse<Site[]>>({
        success: false,
        error: '사용자 ID가 필요합니다.'
      }, { status: 400 });
    }

    let userSites = mockSites;

    // DAOL 계정이 아닌 경우 자신의 사이트만 조회
    if (req.user?.role !== 'daol') {
      userSites = mockSites.filter(site => site.userId === userId);
    }

    return NextResponse.json<ApiResponse<Site[]>>({
      success: true,
      data: userSites,
      message: '사이트 목록을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});

// 새 사이트 생성
export const POST = withPermission('sites', 'create', async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json();
    const { name, domain, description, userId } = body;

    if (!name || !domain || !userId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '필수 필드가 누락되었습니다.'
      }, { status: 400 });
    }

    // 사용자가 자신의 사이트만 생성할 수 있는지 확인
    if (req.user?.role !== 'daol' && userId !== req.user?.id) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '자신의 사이트만 생성할 수 있습니다.'
      }, { status: 403 });
    }

    // 새 사이트 생성
    const newSite: Site = {
      id: Date.now().toString(),
      name,
      domain,
      description,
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
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      userId
    };

    mockSites.push(newSite);

    return NextResponse.json<ApiResponse<Site>>({
      success: true,
      data: newSite,
      message: '사이트가 성공적으로 생성되었습니다.'
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
});
