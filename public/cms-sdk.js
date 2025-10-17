/**
 * DAOL CMS SDK
 * Vercel에 배포된 정적 웹사이트에서 CMS 콘텐츠를 가져오는 JavaScript SDK
 */

class DAOLCMS {
  constructor(config) {
    this.apiUrl = config.apiUrl || 'http://localhost:3000/api';
    this.siteId = config.siteId;
    this.cache = new Map();
    this.cacheTimeout = config.cacheTimeout || 5 * 60 * 1000; // 5분 기본 캐시
  }

  /**
   * 사이트의 모든 콘텐츠를 가져옵니다
   */
  async getContent() {
    if (!this.siteId) {
      throw new Error('siteId가 설정되지 않았습니다.');
    }

    // 캐시 확인
    const cacheKey = `content_${this.siteId}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const response = await fetch(`${this.apiUrl}/public/content/${this.siteId}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || '콘텐츠를 가져올 수 없습니다.');
      }

      // 캐시에 저장
      this.cache.set(cacheKey, {
        data: result.data,
        timestamp: Date.now()
      });

      return result.data;
    } catch (error) {
      console.error('DAOL CMS 콘텐츠 로드 오류:', error);
      throw error;
    }
  }

  /**
   * 특정 필드의 콘텐츠를 가져옵니다
   */
  async getField(fieldName) {
    const data = await this.getContent();
    return data.content[fieldName]?.content || '';
  }

  /**
   * 특정 필드의 타입을 가져옵니다
   */
  async getFieldType(fieldName) {
    const data = await this.getContent();
    return data.content[fieldName]?.type || 'text';
  }

  /**
   * 모든 필드 이름을 가져옵니다
   */
  async getFieldNames() {
    const data = await this.getContent();
    return Object.keys(data.content);
  }

  /**
   * 사이트 정보를 가져옵니다
   */
  async getSiteInfo() {
    const data = await this.getContent();
    return data.site;
  }

  /**
   * 캐시를 지웁니다
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * DOM 요소에 콘텐츠를 자동으로 적용합니다
   */
  async renderContent() {
    try {
      const data = await this.getContent();
      
      // data-daol-field 속성이 있는 모든 요소를 찾아서 콘텐츠 적용
      const elements = document.querySelectorAll('[data-daol-field]');
      
      elements.forEach(element => {
        const fieldName = element.getAttribute('data-daol-field');
        const fieldData = data.content[fieldName];
        
        if (fieldData) {
          const { type, content } = fieldData;
          
          if (type === 'image' && element.tagName === 'IMG') {
            element.src = content;
          } else if (type === 'html') {
            element.innerHTML = content;
          } else {
            element.textContent = content;
          }
        }
      });
    } catch (error) {
      console.error('DAOL CMS 렌더링 오류:', error);
    }
  }
}

// 전역 객체로 등록
window.DAOLCMS = DAOLCMS;

// 자동 초기화 (window.daolCMSConfig가 설정된 경우)
if (window.daolCMSConfig) {
  window.daolCMS = new DAOLCMS(window.daolCMSConfig);
  
  // DOM이 로드되면 자동으로 콘텐츠 렌더링
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.daolCMS.renderContent();
    });
  } else {
    window.daolCMS.renderContent();
  }
}
