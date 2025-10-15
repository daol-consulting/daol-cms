import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse, Site } from '@/types';

// 임시 데이터 저장소 (실제로는 데이터베이스 사용)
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

// 사이트 설정 조회
export async function GET(
  request: NextRequest,
  { params }: { params: { siteId: string } }
) {
  try {
    const { siteId } = params;
    
    const site = mockSites.find(s => s.id === siteId);
    
    if (!site) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트를 찾을 수 없습니다.'
      }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<typeof site.settings>>({
      success: true,
      data: site.settings,
      message: '사이트 설정을 성공적으로 조회했습니다.'
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}

// 사이트 설정 업데이트
export async function PUT(
  request: NextRequest,
  { params }: { params: { siteId: string } }
) {
  try {
    const { siteId } = params;
    const body = await request.json();
    const { seo, analytics, social, maintenance } = body;

    const siteIndex = mockSites.findIndex(s => s.id === siteId);
    
    if (siteIndex === -1) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: '사이트를 찾을 수 없습니다.'
      }, { status: 404 });
    }

    // 설정 업데이트
    mockSites[siteIndex] = {
      ...mockSites[siteIndex],
      settings: {
        seo: seo || mockSites[siteIndex].settings.seo,
        analytics: analytics || mockSites[siteIndex].settings.analytics,
        social: social || mockSites[siteIndex].settings.social,
        maintenance: maintenance || mockSites[siteIndex].settings.maintenance
      },
      updatedAt: new Date()
    };

    return NextResponse.json<ApiResponse<Site>>({
      success: true,
      data: mockSites[siteIndex],
      message: '사이트 설정이 성공적으로 업데이트되었습니다.'
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: '서버 오류가 발생했습니다.'
    }, { status: 500 });
  }
}
