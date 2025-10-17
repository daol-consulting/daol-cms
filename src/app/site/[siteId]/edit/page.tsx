'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ContentEditModal from '@/components/ContentEditModal';
import ImageGallery from '@/components/ImageGallery';

interface ContentItem {
  id: string;
  field_name: string;
  field_type: string;
  field_label: string;
  content: string;
  created_at: string;
  updated_at: string;
}

function SiteEditContent() {
  const params = useParams();
  const router = useRouter();
  const { user, getAuthHeaders, canAccessSite } = useAuth();
  const siteId = params.siteId as string;
  
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'images'>('content');

  useEffect(() => {
    if (siteId) {
      loadContent();
    }
  }, [siteId]);

  const loadContent = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/content?siteId=${siteId}`, {
        headers: getAuthHeaders()
      });
      const result = await response.json();
      
      if (result.success) {
        setContent(result.data);
      } else {
        console.error('콘텐츠 로드 실패:', result.error);
      }
    } catch (error) {
      console.error('콘텐츠 로드 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditContent = (item: ContentItem) => {
    setSelectedContent(item);
    setShowEditModal(true);
  };

  const handleContentSaved = (fieldName: string, newContent: string) => {
    setContent(prev => prev.map(item => 
      item.field_name === fieldName 
        ? { ...item, content: newContent, updated_at: new Date().toISOString() }
        : item
    ));
  };

  const addNewContent = () => {
    const newContent: ContentItem = {
      id: 'new',
      field_name: `field_${Date.now()}`,
      field_type: 'text',
      field_label: '새 필드',
      content: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setSelectedContent(newContent);
    setShowEditModal(true);
  };

  if (!user || !canAccessSite(siteId)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">접근 권한이 없습니다</h1>
          <p className="text-gray-600">해당 사이트에 접근할 권한이 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">콘텐츠 편집</h1>
              <p className="text-gray-600 mt-2">사이트의 콘텐츠를 직접 편집할 수 있습니다</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={addNewContent}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                + 새 콘텐츠 추가
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
              >
                대시보드로 돌아가기
              </button>
            </div>
          </div>
        </div>

        {/* 탭 네비게이션 */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('content')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'content'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📝 콘텐츠 관리
            </button>
            <button
              onClick={() => setActiveTab('images')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'images'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🖼️ 이미지 관리
            </button>
          </nav>
        </div>

        {/* 콘텐츠 탭 */}
        {activeTab === 'content' && (
          <>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">콘텐츠를 불러오는 중...</div>
              </div>
            ) : content.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 mb-4">아직 등록된 콘텐츠가 없습니다</div>
                <button
                  onClick={addNewContent}
                  className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
                >
                  첫 번째 콘텐츠 추가하기
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {content.map((item) => (
                  <div key={item.id} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {item.field_label}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {item.field_name} • {item.field_type}
                        </p>
                      </div>
                      <button
                        onClick={() => handleEditContent(item)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        편집
                      </button>
                    </div>
                    
                    <div className="text-gray-700">
                      {item.field_type === 'image' ? (
                        <img 
                          src={item.content} 
                          alt={item.field_label}
                          className="w-full h-32 object-cover rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <p className="text-sm line-clamp-3">
                          {item.content || '(내용 없음)'}
                        </p>
                      )}
                    </div>
                    
                    <div className="mt-4 text-xs text-gray-400">
                      마지막 업데이트: {new Date(item.updated_at).toLocaleDateString('ko-KR')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* 이미지 탭 */}
        {activeTab === 'images' && (
          <ImageGallery siteId={siteId} />
        )}

        {/* 편집 모달 */}
        {showEditModal && selectedContent && (
          <ContentEditModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setSelectedContent(null);
            }}
            siteId={siteId}
            fieldName={selectedContent.field_name}
            fieldType={selectedContent.field_type as any}
            fieldLabel={selectedContent.field_label}
            initialContent={selectedContent.content}
            onContentSaved={handleContentSaved}
          />
        )}
      </div>
    </div>
  );
}

export default function SiteEditPage() {
  return (
    <ProtectedRoute>
      <SiteEditContent />
    </ProtectedRoute>
  );
}
