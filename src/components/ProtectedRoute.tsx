'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'daol' | 'client';
  requiredPermission?: {
    resource: string;
    action: string;
  };
}

export default function ProtectedRoute({ 
  children, 
  requiredRole,
  requiredPermission 
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // 로그인되지 않은 경우
      if (!user) {
        router.push('/login');
        return;
      }

      // 역할 확인
      if (requiredRole && user.role !== requiredRole) {
        router.push('/dashboard');
        return;
      }

      // 권한 확인
      if (requiredPermission) {
        const { user, hasPermission } = useAuth();
        if (!hasPermission(requiredPermission.resource, requiredPermission.action)) {
          router.push('/dashboard');
          return;
        }
      }
    }
  }, [user, loading, router, requiredRole, requiredPermission]);

  // 로딩 중이거나 인증되지 않은 경우
  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">인증 확인 중...</p>
        </div>
      </div>
    );
  }

  // 권한이 없는 경우
  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">접근 권한이 없습니다</h2>
          <p className="text-gray-600 mb-6">이 페이지에 접근할 권한이 없습니다.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            대시보드로 이동
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
