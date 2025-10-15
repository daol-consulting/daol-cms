'use client';

import React, { useState } from 'react';
import { Button, Input, Modal, Card } from './ui';

// UI 컴포넌트 라이브러리 사용 예시
export default function ExampleUsage() {
  const [showModal, setShowModal] = useState(false);
  const [inputValue, setInputValue] = useState('');

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">DAOL CMS 컴포넌트 라이브러리</h1>
      
      {/* 버튼 예시 */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">버튼 컴포넌트</h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="success">Success Button</Button>
            <Button variant="danger">Danger Button</Button>
            <Button variant="warning">Warning Button</Button>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Button size="sm">Small Button</Button>
            <Button size="md">Medium Button</Button>
            <Button size="lg">Large Button</Button>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Button isLoading>Loading Button</Button>
            <Button disabled>Disabled Button</Button>
          </div>
        </div>
      </Card>

      {/* 입력 필드 예시 */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">입력 필드 컴포넌트</h2>
        <div className="space-y-4 max-w-md">
          <Input
            label="기본 입력 필드"
            placeholder="텍스트를 입력하세요"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          
          <Input
            label="에러가 있는 입력 필드"
            error="이 필드는 필수입니다"
            placeholder="에러 상태 예시"
          />
          
          <Input
            label="도움말이 있는 입력 필드"
            helperText="이 필드에 대한 도움말입니다"
            placeholder="도움말 예시"
          />
        </div>
      </Card>

      {/* 모달 예시 */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">모달 컴포넌트</h2>
        <div className="space-y-4">
          <Button onClick={() => setShowModal(true)}>
            모달 열기
          </Button>
          
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="예시 모달"
            size="md"
          >
            <div className="space-y-4">
              <p className="text-gray-600">
                이것은 모달 컴포넌트의 예시입니다. ESC 키를 누르거나 X 버튼을 클릭하여 닫을 수 있습니다.
              </p>
              <div className="flex justify-end space-x-3">
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  취소
                </Button>
                <Button onClick={() => setShowModal(false)}>
                  확인
                </Button>
              </div>
            </div>
          </Modal>
        </div>
      </Card>

      {/* 카드 예시 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card padding="sm" shadow="sm">
          <h3 className="font-medium text-gray-900 mb-2">작은 패딩, 작은 그림자</h3>
          <p className="text-gray-600 text-sm">이 카드는 작은 패딩과 그림자를 사용합니다.</p>
        </Card>
        
        <Card padding="lg" shadow="lg">
          <h3 className="font-medium text-gray-900 mb-2">큰 패딩, 큰 그림자</h3>
          <p className="text-gray-600">이 카드는 큰 패딩과 그림자를 사용합니다.</p>
        </Card>
      </div>

      {/* 사용법 안내 */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">사용법</h2>
        <div className="space-y-4 text-sm text-gray-600">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">import 방법:</h3>
            <pre className="bg-gray-100 p-3 rounded-md overflow-x-auto">
              <code>{`import { Button, Input, Modal, Card } from '@/components/ui';`}</code>
            </pre>
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900 mb-2">개별 import 방법:</h3>
            <pre className="bg-gray-100 p-3 rounded-md overflow-x-auto">
              <code>{`import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Card from '@/components/ui/Card';`}</code>
            </pre>
          </div>
        </div>
      </Card>
    </div>
  );
}
