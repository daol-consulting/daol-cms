import { NextRequest } from 'next/server';
import { verifyToken, canAccessSite, hasPermission } from './auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    role: 'daol' | 'client';
    sites: string[];
  };
}

// 인증 미들웨어
export function withAuth(
  handler: (req: AuthenticatedRequest) => Promise<Response>
) {
  return async (req: NextRequest): Promise<Response> => {
    // 쿠키에서 토큰 확인
    let token = req.cookies.get('auth-token')?.value;
    
    // Authorization 헤더에서 Bearer 토큰 확인
    if (!token) {
      const authHeader = req.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '인증이 필요합니다.'
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const session = await verifyToken(token);

    if (!session) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '유효하지 않은 토큰입니다.'
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // 요청에 사용자 정보 추가
    const authenticatedReq = req as AuthenticatedRequest;
    authenticatedReq.user = {
      id: session.user.id,
      role: session.user.role,
      sites: session.user.sites
    };

    return handler(authenticatedReq);
  };
}

// 권한 확인 미들웨어
export function withPermission(
  resource: string,
  action: string,
  handler: (req: AuthenticatedRequest) => Promise<Response>
) {
  return withAuth(async (req: AuthenticatedRequest): Promise<Response> => {
    if (!req.user || !hasPermission(req.user as any, resource, action)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '접근 권한이 없습니다.'
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    return handler(req);
  });
}

// 사이트 접근 권한 확인 미들웨어
export function withSiteAccess(
  handler: (req: AuthenticatedRequest, siteId: string) => Promise<Response>
) {
  return withAuth(async (req: AuthenticatedRequest): Promise<Response> => {
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get('siteId') || req.url.split('/').pop();

    if (!siteId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '사이트 ID가 필요합니다.'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    if (!req.user || !canAccessSite(req.user as any, siteId)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '해당 사이트에 접근할 권한이 없습니다.'
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    return handler(req, siteId);
  });
}
