'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await login(formData.email, formData.password);

      if (result) {
        // 로그인 성공 시 대시보드로 이동
        router.push('/dashboard');
      } else {
        setError('잘못된 이메일 또는 비밀번호입니다.');
      }
    } catch (error) {
      console.error('로그인 오류:', error);
      setError('로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* 헤더 */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">DAOL CMS</h1>
          <p className="text-lg text-gray-600">웹사이트 관리 시스템에 로그인하세요</p>
        </div>

        {/* 로그인 폼 */}
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            <div>
              <Input
                label="이메일"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="이메일을 입력하세요"
                required
              />
            </div>

            <div>
              <Input
                label="비밀번호"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="비밀번호를 입력하세요"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              isLoading={loading}
              disabled={loading}
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </Card>

        {/* 데모 계정 정보 */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">데모 계정</h3>
          <div className="space-y-3 text-sm">
            <div className="bg-blue-50 p-3 rounded-md">
              <p className="font-medium text-blue-900">DAOL 관리자</p>
              <p className="text-blue-700">이메일: admin@daol.com</p>
              <p className="text-blue-700">비밀번호: password</p>
              <p className="text-blue-600 text-xs mt-1">모든 사이트 관리 가능</p>
            </div>
            
            <div className="bg-green-50 p-3 rounded-md">
              <p className="font-medium text-green-900">클라이언트 A</p>
              <p className="text-green-700">이메일: client1@example.com</p>
              <p className="text-green-700">비밀번호: password</p>
              <p className="text-green-600 text-xs mt-1">자신의 사이트만 관리 가능</p>
            </div>
            
            <div className="bg-purple-50 p-3 rounded-md">
              <p className="font-medium text-purple-900">클라이언트 B</p>
              <p className="text-purple-700">이메일: client2@example.com</p>
              <p className="text-purple-700">비밀번호: password</p>
              <p className="text-purple-600 text-xs mt-1">자신의 사이트만 관리 가능</p>
            </div>
          </div>
        </Card>

        {/* 회원가입 링크 */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            계정이 없으신가요?{' '}
            <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
              회원가입하기
            </Link>
          </p>
        </div>

        {/* 푸터 */}
        <div className="text-center text-sm text-gray-500">
          <p>© 2024 DAOL CMS. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
