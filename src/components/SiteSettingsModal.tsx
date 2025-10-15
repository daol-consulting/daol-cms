'use client';

import { useState, useEffect } from 'react';
import { Site } from '@/types';

interface SiteSettingsModalProps {
  isOpen: boolean;
  site: Site | null;
  onClose: () => void;
  onSiteUpdated: (site: Site) => void;
}

export default function SiteSettingsModal({ isOpen, site, onClose, onSiteUpdated }: SiteSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'seo' | 'analytics' | 'social' | 'maintenance'>('seo');
  const [formData, setFormData] = useState({
    seo: {
      title: '',
      description: '',
      keywords: '',
      ogImage: ''
    },
    analytics: {
      googleAnalytics: '',
      facebookPixel: ''
    },
    social: {
      facebook: '',
      instagram: '',
      twitter: '',
      youtube: ''
    },
    maintenance: {
      isMaintenanceMode: false,
      maintenanceMessage: ''
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (site) {
      setFormData({
        seo: {
          title: site.settings.seo.title,
          description: site.settings.seo.description,
          keywords: site.settings.seo.keywords.join(', '),
          ogImage: site.settings.seo.ogImage || ''
        },
        analytics: {
          googleAnalytics: site.settings.analytics.googleAnalytics || '',
          facebookPixel: site.settings.analytics.facebookPixel || ''
        },
        social: {
          facebook: site.settings.social.facebook || '',
          instagram: site.settings.social.instagram || '',
          twitter: site.settings.social.twitter || '',
          youtube: site.settings.social.youtube || ''
        },
        maintenance: {
          isMaintenanceMode: site.settings.maintenance.isMaintenanceMode,
          maintenanceMessage: site.settings.maintenance.maintenanceMessage || ''
        }
      });
    }
  }, [site]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!site) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/sites/${site.id}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          seo: {
            ...formData.seo,
            keywords: formData.seo.keywords.split(',').map(k => k.trim()).filter(k => k)
          },
          analytics: formData.analytics,
          social: formData.social,
          maintenance: formData.maintenance
        }),
      });

      const result = await response.json();

      if (result.success) {
        onSiteUpdated(result.data);
        onClose();
      } else {
        alert('설정 저장에 실패했습니다: ' + result.error);
      }
    } catch (error) {
      console.error('설정 저장 오류:', error);
      alert('설정 저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const [section, field] = name.split('.');
    
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }
    }));
  };

  if (!isOpen || !site) return null;

  const tabs = [
    { id: 'seo', label: 'SEO', icon: '🔍' },
    { id: 'analytics', label: '분석', icon: '📊' },
    { id: 'social', label: '소셜', icon: '📱' },
    { id: 'maintenance', label: '유지보수', icon: '🔧' }
  ] as const;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{site.name} 설정</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex">
          {/* 탭 네비게이션 */}
          <div className="w-48 bg-gray-50 border-r">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* 탭 컨텐츠 */}
          <div className="flex-1 p-6 overflow-y-auto">
            <form onSubmit={handleSubmit}>
              {activeTab === 'seo' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">SEO 설정</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      페이지 제목
                    </label>
                    <input
                      type="text"
                      name="seo.title"
                      value={formData.seo.title}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      메타 설명
                    </label>
                    <textarea
                      name="seo.description"
                      value={formData.seo.description}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      키워드 (쉼표로 구분)
                    </label>
                    <input
                      type="text"
                      name="seo.keywords"
                      value={formData.seo.keywords}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="키워드1, 키워드2, 키워드3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Open Graph 이미지 URL
                    </label>
                    <input
                      type="url"
                      name="seo.ogImage"
                      value={formData.seo.ogImage}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">분석 도구</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Google Analytics ID
                    </label>
                    <input
                      type="text"
                      name="analytics.googleAnalytics"
                      value={formData.analytics.googleAnalytics}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="G-XXXXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Facebook Pixel ID
                    </label>
                    <input
                      type="text"
                      name="analytics.facebookPixel"
                      value={formData.analytics.facebookPixel}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123456789012345"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'social' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">소셜 미디어</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      name="social.facebook"
                      value={formData.social.facebook}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      name="social.instagram"
                      value={formData.social.instagram}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Twitter URL
                    </label>
                    <input
                      type="url"
                      name="social.twitter"
                      value={formData.social.twitter}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      YouTube URL
                    </label>
                    <input
                      type="url"
                      name="social.youtube"
                      value={formData.social.youtube}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'maintenance' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">유지보수 모드</h3>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="maintenance.isMaintenanceMode"
                      checked={formData.maintenance.isMaintenanceMode}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      유지보수 모드 활성화
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      유지보수 메시지
                    </label>
                    <textarea
                      name="maintenance.maintenanceMessage"
                      value={formData.maintenance.maintenanceMessage}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="사이트가 일시적으로 점검 중입니다. 빠른 시일 내에 복구하겠습니다."
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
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
                  {loading ? '저장 중...' : '설정 저장'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
