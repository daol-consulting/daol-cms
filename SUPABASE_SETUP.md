# Supabase 설정 가이드

## 1. Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 로그인
2. "New Project" 클릭
3. 프로젝트 이름: `daol-cms`
4. 데이터베이스 비밀번호 설정
5. 지역 선택 (가장 가까운 지역)
6. "Create new project" 클릭

## 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT Secret (선택사항)
JWT_SECRET=your-jwt-secret
```

### 환경 변수 찾기:
1. Supabase 대시보드 → Settings → API
2. `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
3. `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

## 3. 데이터베이스 스키마 적용

### 방법 1: Supabase CLI 사용 (권장)
```bash
# Supabase에 로그인
npx supabase login

# 프로젝트 연결
npx supabase link --project-ref your-project-id

# 마이그레이션 실행
npx supabase db push
```

### 방법 2: 수동 적용
1. Supabase 대시보드 → SQL Editor
2. `supabase/migrations/001_initial_schema.sql` 파일 내용 복사
3. 쿼리 실행

## 4. Storage 버킷 생성

1. Supabase 대시보드 → Storage
2. "Create a new bucket" 클릭
3. 버킷 이름: `media`
4. Public bucket: 체크
5. "Create bucket" 클릭

## 5. RLS 정책 확인

데이터베이스 스키마가 적용되면 자동으로 RLS(Row Level Security) 정책이 설정됩니다.

### 정책 확인:
- Users 테이블: 자신의 데이터만 조회 가능
- Sites 테이블: 소유한 사이트만 조회 가능
- Media 테이블: 접근 권한이 있는 사이트의 미디어만 조회 가능

## 6. 테스트 사용자 생성

### 방법 1: Supabase Auth 사용
1. Supabase 대시보드 → Authentication → Users
2. "Add user" 클릭
3. 이메일과 비밀번호 입력
4. "Create user" 클릭

### 방법 2: SQL로 직접 생성
```sql
-- DAOL 관리자 생성
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@daol.com',
  crypt('password', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- users 테이블에 정보 추가
INSERT INTO users (id, email, name, role, is_active)
SELECT id, email, 'DAOL 관리자', 'daol', true
FROM auth.users WHERE email = 'admin@daol.com';
```

## 7. 개발 서버 실행

```bash
npm run dev
```

## 8. 배포 (Vercel)

### Vercel CLI 설치
```bash
npm i -g vercel
```

### 환경 변수 설정
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
```

### 배포
```bash
vercel --prod
```

## 9. 문제 해결

### 일반적인 문제들:

1. **RLS 정책 오류**
   - Supabase 대시보드 → Authentication → Policies에서 정책 확인

2. **Storage 접근 오류**
   - Storage → Policies에서 public 접근 정책 확인

3. **인증 오류**
   - 환경 변수가 올바르게 설정되었는지 확인
   - Supabase 프로젝트 URL과 키가 정확한지 확인

## 10. 보안 고려사항

1. **환경 변수 보안**
   - `.env.local` 파일을 `.gitignore`에 추가
   - 프로덕션에서는 Vercel 환경 변수 사용

2. **RLS 정책**
   - 모든 테이블에 RLS가 활성화되어 있는지 확인
   - 적절한 정책이 설정되어 있는지 확인

3. **API 키 보안**
   - Service Role Key는 서버 사이드에서만 사용
   - Anon Key는 클라이언트 사이드에서 사용 가능

## 11. 모니터링

1. **Supabase 대시보드**
   - Database → Logs에서 쿼리 로그 확인
   - API → Logs에서 API 사용량 확인

2. **Vercel 대시보드**
   - Functions에서 서버리스 함수 로그 확인
   - Analytics에서 성능 메트릭 확인
