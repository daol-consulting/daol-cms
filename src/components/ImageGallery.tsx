'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ImageUploadModal from './ImageUploadModal';

interface MediaItem {
  id: string;
  file_name: string;
  original_name: string;
  file_url: string;
  category: string;
  alt_text: string;
  created_at: string;
}

interface ImageGalleryProps {
  siteId: string;
  category?: string;
  onImageSelect?: (imageUrl: string) => void;
  selectable?: boolean;
}

export default function ImageGallery({
  siteId,
  category,
  onImageSelect,
  selectable = false
}: ImageGalleryProps) {
  const [images, setImages] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { getAuthHeaders } = useAuth();

  useEffect(() => {
    loadImages();
  }, [siteId, category]);

  const loadImages = async () => {
    try {
      setLoading(true);
      let url = `/api/media?siteId=${siteId}`;
      if (category) {
        url += `&category=${category}`;
      }

      const response = await fetch(url, {
        headers: getAuthHeaders()
      });
      const result = await response.json();

      if (result.success) {
        setImages(result.data);
      } else {
        console.error('이미지 로드 실패:', result.error);
      }
    } catch (error) {
      console.error('이미지 로드 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUploaded = (imageData: any) => {
    // 새 이미지를 목록에 추가
    const newImage: MediaItem = {
      id: imageData.id,
      file_name: imageData.fileName,
      original_name: imageData.originalName,
      file_url: imageData.fileUrl,
      category: imageData.category,
      alt_text: imageData.altText,
      created_at: imageData.createdAt
    };
    setImages(prev => [newImage, ...prev]);
  };

  const handleImageClick = (imageUrl: string) => {
    if (selectable) {
      setSelectedImage(imageUrl);
      onImageSelect?.(imageUrl);
    } else {
      // 이미지 확대 보기
      window.open(imageUrl, '_blank');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('이 이미지를 삭제하시겠습니까?')) return;

    try {
      const response = await fetch(`/api/media/${imageId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const result = await response.json();

      if (result.success) {
        setImages(prev => prev.filter(img => img.id !== imageId));
      } else {
        alert('삭제 실패: ' + result.error);
      }
    } catch (error) {
      console.error('삭제 오류:', error);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">이미지를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 헤더 */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">
          이미지 갤러리 {category && `(${category})`}
        </h3>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          + 이미지 업로드
        </button>
      </div>

      {/* 이미지 그리드 */}
      {images.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-gray-400 text-4xl mb-4">🖼️</div>
          <p className="text-gray-600 mb-4">업로드된 이미지가 없습니다</p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            첫 번째 이미지 업로드하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image) => (
            <div
              key={image.id}
              className={`relative group bg-white rounded-lg shadow-md overflow-hidden ${
                selectable ? 'cursor-pointer' : ''
              } ${selectedImage === image.file_url ? 'ring-2 ring-blue-500' : ''}`}
              onClick={() => handleImageClick(image.file_url)}
            >
              <img
                src={image.file_url}
                alt={image.alt_text || image.original_name}
                className="w-full h-32 object-cover"
                loading="lazy"
              />
              
              {/* 호버 시 정보 표시 */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="text-white text-center p-2">
                  <p className="text-sm font-medium truncate">
                    {image.original_name}
                  </p>
                  <p className="text-xs opacity-75">
                    {new Date(image.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
              </div>

              {/* 선택 모드가 아닐 때만 삭제 버튼 표시 */}
              {!selectable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteImage(image.id);
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                >
                  ×
                </button>
              )}

              {/* 선택 표시 */}
              {selectable && selectedImage === image.file_url && (
                <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                  ✓
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 이미지 업로드 모달 */}
      <ImageUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        siteId={siteId}
        category={category}
        onImageUploaded={handleImageUploaded}
      />
    </div>
  );
}
