'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Site } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import AddSiteModal from '@/components/AddSiteModal';
import EditSiteModal from '@/components/EditSiteModal';
import SiteSettingsModal from '@/components/SiteSettingsModal';
import MediaUploadModal from '@/components/MediaUploadModal';
import MediaLibraryModal from '@/components/MediaLibraryModal';

function DashboardContent() {
  const { user, logout, hasPermission, canAccessSite, getAuthHeaders } = useAuth();
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showMediaUploadModal, setShowMediaUploadModal] = useState(false);
  const [showMediaLibraryModal, setShowMediaLibraryModal] = useState(false);
  const [editingSite, setEditingSite] = useState<Site | null>(null);

  useEffect(() => {
    loadSites();
  }, []);

  const loadSites = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/sites?userId=${user.id}`, {
        headers: getAuthHeaders()
      });
      const result = await response.json();
      
      if (result.success) {
        // 사용자 권한에 따라 사이트 필터링
        const filteredSites = result.data.filter((site: Site) => canAccessSite(site.id));
        setSites(filteredSites);
      } else {
        console.error('사이트 로드 실패:', result.error);
      }
    } catch (error) {
      console.error('사이트 로드 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSiteSelect = (site: Site) => {
    setSelectedSite(site);
  };

  const handleSiteAdded = (newSite: Site) => {
    setSites(prev => [...prev, newSite]);
    setSelectedSite(newSite);
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleSiteUpdated = (updatedSite: Site) => {
    setSites(prev => prev.map(site => 
      site.id === updatedSite.id ? updatedSite : site
    ));
    if (selectedSite?.id === updatedSite.id) {
      setSelectedSite(updatedSite);
    }
    setEditingSite(null);
  };

  const handleEditSite = (site: Site) => {
    setEditingSite(site);
    setShowEditModal(true);
  };

  const handleSettingsSite = (site: Site) => {
    setEditingSite(site);
    setShowSettingsModal(true);
  };

  const handleMediaUploaded = (media: any) => {
    console.log('미디어 업로드됨:', media);
    // 필요시 상태 업데이트
  };

  const handleMediaSelected = (media: any) => {
    console.log('미디어 선택됨:', media);
    // 선택된 미디어 처리
  };

  const generateIntegrationCode = (site: Site) => {
    const apiKey = `daol_${site.id}_${Date.now()}`; // 실제로는 더 안전한 키 생성
    
    return `
<!-- DAOL CMS 통합 코드 -->
<script>
  window.daolCMSConfig = {
    apiUrl: '${window.location.origin}/api',
    siteId: '${site.id}',
    apiKey: '${apiKey}'
  };
</script>
<script src="${window.location.origin}/cms-integration.js"></script>

<!-- 편집 가능한 요소들에 data 속성 추가 -->
<div data-daol-editable data-daol-field-name="hero-title" data-daol-field-type="text">
  여기에 제목을 입력하세요
</div>

<div data-daol-editable data-daol-field-name="hero-subtitle" data-daol-field-type="textarea">
  여기에 부제목을 입력하세요
</div>

<img data-daol-editable data-daol-field-name="hero-image" data-daol-field-type="text" 
     src="placeholder.jpg" alt="히어로 이미지" />
`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">사이트 목록을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">DAOL CMS 대시보드</h1>
              <div className="ml-4 flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user?.role === 'daol' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {user?.role === 'daol' ? 'DAOL 관리자' : '클라이언트'}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">안녕하세요,</span>
                <span className="text-sm font-medium text-gray-900">{user?.name}</span>
              </div>
              
              {/* DAOL 관리자용 네비게이션 */}
              {user?.role === 'daol' && (
                <Link
                  href="/admin/users"
                  className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors text-sm"
                >
                  사용자 관리
                </Link>
              )}
              
              <button 
                onClick={loadSites}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                새로고침
              </button>
              <button 
                onClick={handleLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* 사이트 목록 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">연결된 사이트</h2>
              {hasPermission('sites', 'create') && (
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
                >
                  + 새 사이트 추가
                </button>
              )}
            </div>
            
            {sites.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">연결된 사이트가 없습니다.</p>
                {hasPermission('sites', 'create') && (
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    새 사이트 추가
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {sites.map((site) => (
                  <div
                    key={site.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedSite?.id === site.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleSiteSelect(site)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">{site.name}</h3>
                        <p className="text-sm text-gray-500">{site.domain}</p>
                        {site.description && (
                          <p className="text-sm text-gray-600 mt-1">{site.description}</p>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/site/${site.id}/edit`);
                          }}
                          className="text-green-600 hover:text-green-700 text-sm font-medium"
                        >
                          콘텐츠 편집
                        </button>
                        {hasPermission('sites', 'update') && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditSite(site);
                            }}
                            className="text-blue-600 hover:text-blue-700 text-sm"
                          >
                            편집
                          </button>
                        )}
                        {hasPermission('settings', 'update') && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSettingsSite(site);
                            }}
                            className="text-gray-600 hover:text-gray-700 text-sm"
                          >
                            설정
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 사이트 상세 정보 및 통합 코드 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            {selectedSite ? (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  {selectedSite.name} - 통합 설정
                </h2>
                
                <div className="space-y-6">
                  {/* 사이트 정보 */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">사이트 정보</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">도메인:</span>
                          <p className="text-gray-900">{selectedSite.domain}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">상태:</span>
                          <p className="text-green-600">연결됨</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">생성일:</span>
                          <p className="text-gray-900">
                            {new Date(selectedSite.createdAt).toLocaleDateString('ko-KR')}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">마지막 업데이트:</span>
                          <p className="text-gray-900">
                            {new Date(selectedSite.updatedAt).toLocaleDateString('ko-KR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 통합 코드 */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">통합 코드</h3>
                    <div className="bg-gray-900 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-300 text-sm">HTML 코드</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(generateIntegrationCode(selectedSite));
                          }}
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          복사
                        </button>
                      </div>
                      <pre className="text-green-400 text-xs overflow-x-auto">
                        <code>{generateIntegrationCode(selectedSite)}</code>
                      </pre>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      위 코드를 사이트의 HTML에 추가하면 CMS 기능을 사용할 수 있습니다.
                    </p>
                  </div>

                  {/* 미디어 관리 */}
                  {hasPermission('media', 'create') && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">미디어 관리</h3>
                      <div className="flex space-x-3">
                        <button
                          onClick={() => setShowMediaUploadModal(true)}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                        >
                          📁 미디어 업로드
                        </button>
                        <button
                          onClick={() => setShowMediaLibraryModal(true)}
                          className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors text-sm"
                        >
                          🖼️ 미디어 라이브러리
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 사용법 */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">사용법</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>1. 통합 코드를 사이트 HTML에 추가</p>
                      <p>2. 편집하고 싶은 요소에 <code className="bg-gray-100 px-1 rounded">data-daol-editable</code> 속성 추가</p>
                      <p>3. 오른쪽 하단의 편집 버튼을 클릭하여 편집 모드 활성화</p>
                      <p>4. 편집하고 싶은 요소를 클릭하여 내용 수정</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">사이트를 선택하세요</h3>
                <p className="text-gray-500">왼쪽에서 편집할 사이트를 선택하면 통합 설정을 확인할 수 있습니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 모달들 */}
      <AddSiteModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSiteAdded={handleSiteAdded}
      />

      <EditSiteModal
        isOpen={showEditModal}
        site={editingSite}
        onClose={() => {
          setShowEditModal(false);
          setEditingSite(null);
        }}
        onSiteUpdated={handleSiteUpdated}
      />

      <SiteSettingsModal
        isOpen={showSettingsModal}
        site={editingSite}
        onClose={() => {
          setShowSettingsModal(false);
          setEditingSite(null);
        }}
        onSiteUpdated={handleSiteUpdated}
      />

      {selectedSite && (
        <>
          <MediaUploadModal
            isOpen={showMediaUploadModal}
            siteId={selectedSite.id}
            onClose={() => setShowMediaUploadModal(false)}
            onMediaUploaded={handleMediaUploaded}
          />

          <MediaLibraryModal
            isOpen={showMediaLibraryModal}
            siteId={selectedSite.id}
            onClose={() => setShowMediaLibraryModal(false)}
            onMediaSelected={handleMediaSelected}
          />
        </>
      )}
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
