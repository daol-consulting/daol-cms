# DAOL CMS - 웹사이트 관리 도구

DAOL 웹호스팅 회사를 위한 통합 CMS(Content Management System) 플랫폼입니다. 클라이언트들이 자신의 웹사이트를 쉽게 관리하고 컨텐츠를 업데이트할 수 있도록 도와줍니다.

## 🚀 주요 기능

- **다중 사이트 관리**: 여러 클라이언트의 웹사이트를 하나의 대시보드에서 관리
- **실시간 편집**: 기존 웹사이트에서 바로 컨텐츠 편집 가능
- **드래그 앤 드롭**: 직관적인 인터페이스로 쉽게 이미지 업로드
- **SEO 관리**: 검색엔진 최적화를 위한 메타데이터 관리
- **API 기반 통합**: 기존 웹사이트에 최소한의 코드로 통합

## 🏗️ 기술 스택

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Supabase/Vercel Postgres)
- **Storage**: Vercel Blob
- **Authentication**: NextAuth.js
- **Deployment**: Vercel

## 📋 설치 및 실행

### 1. 프로젝트 클론 및 의존성 설치

```bash
git clone <repository-url>
cd daol-cms
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 변수들을 설정하세요:

```env
# 데이터베이스
DATABASE_URL="your-database-url"

# 인증
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Supabase (선택사항)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 🔧 기존 웹사이트와의 통합

### 1. 통합 코드 추가

대시보드에서 사이트를 선택하면 통합 코드를 생성할 수 있습니다. 해당 코드를 기존 웹사이트의 HTML에 추가하세요:

```html
<!-- DAOL CMS 통합 코드 -->
<script>
  window.daolCMSConfig = {
    apiUrl: 'https://your-cms-domain.com/api',
    siteId: 'your-site-id',
    apiKey: 'your-api-key'
  };
</script>
<script src="https://your-cms-domain.com/cms-integration.js"></script>
```

### 2. 편집 가능한 요소 설정

편집하고 싶은 HTML 요소에 다음 속성들을 추가하세요:

```html
<!-- 텍스트 편집 -->
<div data-daol-editable data-daol-field-name="hero-title" data-daol-field-type="text">
  편집할 제목
</div>

<!-- 이미지 편집 -->
<img data-daol-editable data-daol-field-name="hero-image" data-daol-field-type="text" 
     src="image.jpg" alt="이미지 설명" />

<!-- 긴 텍스트 편집 -->
<div data-daol-editable data-daol-field-name="description" data-daol-field-type="textarea">
  편집할 긴 텍스트 내용
</div>
```

### 3. 편집 모드 활성화

사이트에 통합 코드를 추가하면 오른쪽 하단에 편집 버튼이 나타납니다. 버튼을 클릭하여 편집 모드를 활성화한 후, 편집하고 싶은 요소를 클릭하세요.

## 📁 프로젝트 구조

```
src/
├── app/
│   ├── api/                 # API 엔드포인트
│   │   ├── sites/          # 사이트 관리 API
│   │   └── content/        # 컨텐츠 관리 API
│   ├── dashboard/          # 관리자 대시보드
│   ├── layout.tsx          # 루트 레이아웃
│   └── page.tsx            # 메인 페이지
├── components/             # 재사용 가능한 컴포넌트
├── lib/                    # 유틸리티 함수들
├── types/                  # TypeScript 타입 정의
└── public/
    └── cms-integration.js  # 기존 사이트 통합 스크립트
```

## 🎯 사용 시나리오

### 클라이언트 관점
1. 웹사이트 관리자가 제공한 통합 코드를 사이트에 추가
2. 오른쪽 하단의 편집 버튼 클릭
3. 편집하고 싶은 텍스트나 이미지 클릭
4. 팝업에서 내용 수정 후 저장
5. 변경사항이 즉시 웹사이트에 반영

### 관리자 관점
1. 대시보드에서 연결된 사이트 목록 확인
2. 새 사이트 추가 및 통합 코드 생성
3. 사이트별 설정 및 권한 관리
4. 컨텐츠 변경 이력 추적

## 💰 비용 예상

### Vercel Pro 플랜
- **월 $20**: 팀 계정, 무제한 사이트
- **대역폭**: 월 1TB 포함
- **함수 실행**: 월 1000GB-초

### 추가 비용
- **PostgreSQL**: $10-20/월 (사용량에 따라)
- **Blob Storage**: $0.15/GB
- **총 예상 비용**: $30-50/월

## 🔄 배포

### Vercel에 배포

1. GitHub에 코드 푸시
2. Vercel에서 프로젝트 연결
3. 환경 변수 설정
4. 자동 배포 완료

```bash
# Vercel CLI 사용 시
npm i -g vercel
vercel --prod
```

## 🛠️ 개발 로드맵

- [ ] 사용자 인증 시스템
- [ ] 파일 업로드 시스템
- [ ] 실시간 미리보기
- [ ] 백업/복원 기능
- [ ] 다국어 지원
- [ ] 모바일 앱

## 📞 지원

문제가 발생하거나 기능 요청이 있으시면 이슈를 생성해주세요.

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.
