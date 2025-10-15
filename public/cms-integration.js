/**
 * DAOL CMS 통합 스크립트
 * 기존 웹사이트에 이 스크립트를 추가하여 CMS 기능을 사용할 수 있습니다.
 */

class DAOLCMS {
  constructor(config) {
    this.apiUrl = config.apiUrl || 'https://your-cms-domain.com/api';
    this.siteId = config.siteId;
    this.apiKey = config.apiKey;
    this.version = '1.0.0';
    
    this.init();
  }

  init() {
    console.log('DAOL CMS 초기화 중...');
    this.loadStyles();
    this.setupEventListeners();
  }

  // CSS 스타일 로드
  loadStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .daol-cms-editor {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        padding: 16px;
        min-width: 300px;
        max-height: 80vh;
        overflow-y: auto;
      }
      
      .daol-cms-toggle {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 10000;
        background: #3B82F6;
        color: white;
        border: none;
        border-radius: 50%;
        width: 60px;
        height: 60px;
        cursor: pointer;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        transition: all 0.2s;
      }
      
      .daol-cms-toggle:hover {
        background: #2563EB;
        transform: scale(1.05);
      }
      
      .daol-cms-field {
        margin-bottom: 16px;
      }
      
      .daol-cms-field label {
        display: block;
        font-weight: 500;
        margin-bottom: 4px;
        color: #374151;
      }
      
      .daol-cms-field input,
      .daol-cms-field textarea {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        font-size: 14px;
      }
      
      .daol-cms-field textarea {
        resize: vertical;
        min-height: 80px;
      }
      
      .daol-cms-button {
        background: #3B82F6;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
        margin-right: 8px;
      }
      
      .daol-cms-button:hover {
        background: #2563EB;
      }
      
      .daol-cms-button.secondary {
        background: #6B7280;
      }
      
      .daol-cms-button.secondary:hover {
        background: #4B5563;
      }
      
      .daol-cms-editable {
        outline: 2px dashed #3B82F6;
        outline-offset: 2px;
        cursor: pointer;
        transition: outline-color 0.2s;
      }
      
      .daol-cms-editable:hover {
        outline-color: #1D4ED8;
      }
    `;
    document.head.appendChild(style);
  }

  // 이벤트 리스너 설정
  setupEventListeners() {
    // 편집 가능한 요소들에 클릭 이벤트 추가
    document.addEventListener('click', (e) => {
      const editableElement = e.target.closest('[data-daol-editable]');
      if (editableElement) {
        e.preventDefault();
        this.openEditor(editableElement);
      }
    });
  }

  // 편집기 열기
  openEditor(element) {
    const fieldType = element.dataset.daolFieldType || 'text';
    const fieldName = element.dataset.daolFieldName || 'content';
    
    // 기존 편집기 제거
    const existingEditor = document.querySelector('.daol-cms-editor');
    if (existingEditor) {
      existingEditor.remove();
    }

    // 새 편집기 생성
    const editor = this.createEditor(element, fieldType, fieldName);
    document.body.appendChild(editor);
  }

  // 편집기 UI 생성
  createEditor(element, fieldType, fieldName) {
    const editor = document.createElement('div');
    editor.className = 'daol-cms-editor';
    
    const currentValue = this.getElementValue(element);
    
    editor.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="margin: 0; font-size: 16px; font-weight: 600;">${fieldName} 편집</h3>
        <button onclick="this.closest('.daol-cms-editor').remove()" style="background: none; border: none; font-size: 20px; cursor: pointer;">×</button>
      </div>
      
      <div class="daol-cms-field">
        <label>내용</label>
        ${fieldType === 'textarea' ? 
          `<textarea id="daol-edit-content" placeholder="내용을 입력하세요...">${currentValue}</textarea>` :
          `<input type="text" id="daol-edit-content" value="${currentValue}" placeholder="내용을 입력하세요...">`
        }
      </div>
      
      <div style="display: flex; gap: 8px;">
        <button class="daol-cms-button" onclick="daolCMS.saveChanges('${fieldName}', this.closest('.daol-cms-editor'))">
          저장
        </button>
        <button class="daol-cms-button secondary" onclick="this.closest('.daol-cms-editor').remove()">
          취소
        </button>
      </div>
    `;
    
    return editor;
  }

  // 요소의 현재 값 가져오기
  getElementValue(element) {
    if (element.tagName === 'IMG') {
      return element.alt || '';
    } else if (element.tagName === 'A') {
      return element.href || '';
    } else {
      return element.textContent || element.innerHTML || '';
    }
  }

  // 변경사항 저장
  async saveChanges(fieldName, editorElement) {
    const contentInput = editorElement.querySelector('#daol-edit-content');
    const newValue = contentInput.value;
    
    try {
      // API 호출하여 데이터 저장
      const response = await fetch(`${this.apiUrl}/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          siteId: this.siteId,
          fieldName: fieldName,
          content: newValue,
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        // 페이지에서 해당 요소 업데이트
        this.updateElement(fieldName, newValue);
        editorElement.remove();
        
        // 성공 메시지 표시
        this.showNotification('변경사항이 저장되었습니다.', 'success');
      } else {
        throw new Error('저장에 실패했습니다.');
      }
    } catch (error) {
      console.error('저장 오류:', error);
      this.showNotification('저장 중 오류가 발생했습니다.', 'error');
    }
  }

  // 요소 업데이트
  updateElement(fieldName, newValue) {
    const elements = document.querySelectorAll(`[data-daol-field-name="${fieldName}"]`);
    elements.forEach(element => {
      if (element.tagName === 'IMG') {
        element.alt = newValue;
      } else if (element.tagName === 'A') {
        element.href = newValue;
      } else {
        element.textContent = newValue;
      }
    });
  }

  // 알림 표시
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6'};
      color: white;
      padding: 12px 24px;
      border-radius: 4px;
      z-index: 10001;
      font-size: 14px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  // 토글 버튼 추가
  addToggleButton() {
    const toggleButton = document.createElement('button');
    toggleButton.className = 'daol-cms-toggle';
    toggleButton.innerHTML = '✏️';
    toggleButton.title = 'CMS 편집 모드';
    
    let isEditorMode = false;
    
    toggleButton.addEventListener('click', () => {
      isEditorMode = !isEditorMode;
      this.toggleEditorMode(isEditorMode);
      toggleButton.style.background = isEditorMode ? '#10B981' : '#3B82F6';
    });
    
    document.body.appendChild(toggleButton);
  }

  // 편집 모드 토글
  toggleEditorMode(enabled) {
    const editableElements = document.querySelectorAll('[data-daol-editable]');
    editableElements.forEach(element => {
      if (enabled) {
        element.classList.add('daol-cms-editable');
      } else {
        element.classList.remove('daol-cms-editable');
      }
    });
  }
}

// 전역 변수로 설정
window.daolCMS = null;

// 자동 초기화
document.addEventListener('DOMContentLoaded', () => {
  // 설정이 있다면 자동으로 초기화
  if (window.daolCMSConfig) {
    window.daolCMS = new DAOLCMS(window.daolCMSConfig);
    window.daolCMS.addToggleButton();
  }
});

// 수동 초기화 함수
window.initDAOLCMS = function(config) {
  window.daolCMS = new DAOLCMS(config);
  window.daolCMS.addToggleButton();
};
