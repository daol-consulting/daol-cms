'use client';

import { useState, useEffect } from 'react';
import { Media } from '@/types';

interface MediaLibraryModalProps {
  isOpen: boolean;
  siteId: string;
  onClose: () => void;
  onMediaSelected: (media: Media) => void;
}

export default function MediaLibraryModal({ isOpen, siteId, onClose, onMediaSelected }: MediaLibraryModalProps) {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);

  useEffect(() => {
    if (isOpen && siteId) {
      loadMedia();
    }
  }, [isOpen, siteId]);

  const loadMedia = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/media?siteId=${siteId}`);
      const result = await response.json();
      
      if (result.success) {
        setMedia(result.data);
      } else {
        console.error('미디어 로드 실패:', result.error);
      }
    } catch (error) {
      console.error('미디어 로드 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMediaSelect = (media: Media) => {
    setSelectedMedia(media);
  };

  const handleConfirm = () => {
    if (selectedMedia) {
      onMediaSelected(selectedMedia);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">미디어 라이브러리</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex h-[600px]">
          {/* 미디어 그리드 */}
          <div className="flex-1 p-6 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">미디어를 불러오는 중...</p>
                </div>
              </div>
            ) : media.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">업로드된 미디어가 없습니다</h3>
                <p className="text-gray-500">새로운 파일을 업로드해보세요.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {media.map((item) => (
                  <div
                    key={item.id}
                    className={`border rounded-lg overflow-hidden cursor-pointer transition-colors ${
                      selectedMedia?.id === item.id
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleMediaSelect(item)}
                  >
                    <div className="aspect-square bg-gray-100 flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="p-2">
                      <p className="text-sm font-medium text-gray-900 truncate" title={item.originalName}>
                        {item.originalName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(item.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 선택된 미디어 미리보기 */}
          {selectedMedia && (
            <div className="w-80 border-l bg-gray-50 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">미디어 정보</h3>
              
              <div className="space-y-4">
                <div className="aspect-square bg-white border rounded-lg flex items-center justify-center">
                  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">파일명:</span>
                    <p className="text-gray-900 break-words">{selectedMedia.originalName}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">크기:</span>
                    <p className="text-gray-900">{(selectedMedia.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">형식:</span>
                    <p className="text-gray-900">{selectedMedia.mimeType}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">업로드일:</span>
                    <p className="text-gray-900">
                      {new Date(selectedMedia.createdAt).toLocaleDateString('ko-KR')}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alt 텍스트
                  </label>
                  <input
                    type="text"
                    value={selectedMedia.alt || ''}
                    onChange={(e) => {
                      setSelectedMedia(prev => prev ? { ...prev, alt: e.target.value } : null);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="이미지 설명을 입력하세요"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedMedia}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            선택
          </button>
        </div>
      </div>
    </div>
  );
}
