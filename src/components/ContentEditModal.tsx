'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ImageSelector from './ImageSelector';

interface ContentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteId: string;
  fieldName: string;
  fieldType: 'text' | 'textarea' | 'image' | 'html';
  fieldLabel: string;
  initialContent: string;
  onContentSaved: (fieldName: string, content: string) => void;
}

export default function ContentEditModal({
  isOpen,
  onClose,
  siteId,
  fieldName,
  fieldType,
  fieldLabel,
  initialContent,
  onContentSaved
}: ContentEditModalProps) {
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(false);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const { getAuthHeaders } = useAuth();

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      alert('내용을 입력해주세요.');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/content', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          siteId,
          fieldName,
          fieldType,
          fieldLabel,
          content
        }),
      });

      const result = await response.json();

      if (result.success) {
        onContentSaved(fieldName, content);
        onClose();
      } else {
        alert('콘텐츠 저장에 실패했습니다: ' + result.error);
      }
    } catch (error) {
      console.error('콘텐츠 저장 오류:', error);
      alert('콘텐츠 저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {fieldLabel} 편집
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {fieldLabel}
              </label>
              
              {fieldType === 'text' && (
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`${fieldLabel}을 입력하세요`}
                  required
                />
              )}
              
              {fieldType === 'textarea' && (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`${fieldLabel}을 입력하세요`}
                  required
                />
              )}
              
              {fieldType === 'html' && (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={10}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder={`${fieldLabel} HTML을 입력하세요`}
                  required
                />
              )}
              
              {fieldType === 'image' && (
                <div className="space-y-4">
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="이미지 URL을 입력하거나 갤러리에서 선택하세요"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowImageSelector(true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      갤러리
                    </button>
                  </div>
                  {content && (
                    <div className="mt-2">
                      <img 
                        src={content} 
                        alt="미리보기" 
                        className="max-w-full h-48 object-contain border rounded"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>

        {/* 이미지 선택기 모달 */}
        {showImageSelector && (
          <ImageSelector
            siteId={siteId}
            onImageSelect={(imageUrl) => {
              setContent(imageUrl);
              setShowImageSelector(false);
            }}
            onClose={() => setShowImageSelector(false)}
          />
        )}
      </div>
    </div>
  );
}
