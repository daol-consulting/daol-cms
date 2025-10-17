# MHK 태권도 - CMS 사용자 가이드

## 🎯 로그인 정보
- **CMS 대시보드**: http://localhost:3000/dashboard
- **이메일**: `mhk@taekwondo.com`
- **비밀번호**: `mhk123!@#`
- **역할**: 클라이언트 (자신의 사이트만 관리 가능)

## 🏠 대시보드 사용법

### 1. 로그인
1. CMS 대시보드 접속
2. 이메일과 비밀번호 입력
3. "로그인" 버튼 클릭

### 2. 사이트 관리
- **보이는 사이트**: MHK 태권도 사이트만 표시됩니다
- **다른 클라이언트 사이트**: 접근할 수 없습니다

### 3. 콘텐츠 편집
1. MHK 태권도 사이트 카드에서 **"콘텐츠 편집"** 버튼 클릭
2. 콘텐츠 목록에서 편집하고 싶은 항목의 **"편집"** 버튼 클릭
3. 내용 수정 후 **"저장"** 버튼 클릭

## 📝 현재 관리 가능한 콘텐츠

### ✅ 기본 콘텐츠
- **메인 제목** (`main-title`): 사이트 메인 제목
- **메인 부제목** (`main-subtitle`): 사이트 부제목
- **소개글** (`about-text`): 태권도원 소개
- **클래스 제목** (`class-title`): 클래스 안내 제목
- **클래스 설명** (`class-description`): 클래스 설명
- **클래스 시간표** (`class-schedule`): 수업 시간표

### 📞 연락처 정보
- **전화번호** (`contact-phone`): 02-1234-5678
- **이메일** (`contact-email`): info@mhk-taekwondo.com
- **주소** (`contact-address`): 서울시 강남구 테헤란로 123, MHK 빌딩 3층

### 🎉 팝업/공지사항
- **팝업 제목** (`popup-title`): 팝업 제목
- **팝업 메시지** (`popup-message`): 팝업 내용

## ➕ 새 콘텐츠 추가하기

1. **콘텐츠 편집 페이지**에서 **"+ 새 콘텐츠 추가"** 버튼 클릭
2. 필드 정보 입력:
   - **필드명**: HTML에서 사용할 이름 (예: `instructor-name`)
   - **필드 타입**: text, textarea, html, image 중 선택
   - **필드 라벨**: 관리자가 보는 이름 (예: "강사 이름")
   - **내용**: 실제 표시될 콘텐츠
3. **저장** 버튼 클릭

## 🌐 웹사이트 연동

### Vercel 사이트에 추가할 코드:
```html
<!-- HTML <head> 섹션에 추가 -->
<script>
window.daolCMSConfig = {
    apiUrl: 'https://your-cms-domain.com/api',
    siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4',
    cacheTimeout: 5 * 60 * 1000
};
</script>
<script src="https://your-cms-domain.com/cms-sdk.js"></script>
```

### 편집 가능한 요소 만들기:
```html
<h1 data-daol-field="main-title">기본 제목</h1>
<p data-daol-field="about-text">기본 소개글</p>
<div data-daol-field="class-schedule">기본 시간표</div>
```

## 🔄 실시간 업데이트

- **변경사항**: CMS에서 수정하면 웹사이트에 자동 반영
- **캐시**: 5분 캐시로 인해 즉시 반영되지 않을 수 있음
- **테스트**: http://localhost:3000/mhk-taekwondo-example.html 에서 확인 가능

## 🛡️ 보안 및 권한

- **자신의 사이트만 관리**: 다른 클라이언트 사이트는 볼 수 없음
- **콘텐츠만 편집**: 사이트 설정이나 삭제는 불가능
- **새 콘텐츠 추가**: 언제든지 새로운 콘텐츠 필드 추가 가능

## 📞 지원

문제가 발생하면 DAOL 팀에 연락하세요:
- **이메일**: support@daol.com
- **CMS 대시보드**: http://localhost:3000/dashboard

---

## 🎯 사용 예시

### 시나리오 1: 클래스 시간 변경
1. CMS 대시보드 로그인
2. "콘텐츠 편집" 클릭
3. "클래스 시간표" 편집 버튼 클릭
4. 새로운 시간으로 수정
5. 저장

### 시나리오 2: 새로운 강사 정보 추가
1. CMS 대시보드 로그인
2. "콘텐츠 편집" 클릭
3. "새 콘텐츠 추가" 클릭
4. 필드명: `instructor-info`
5. 필드 타입: textarea
6. 필드 라벨: "강사 소개"
7. 내용 입력 후 저장

이제 MHK 태권도 클라이언트가 직접 웹사이트를 관리할 수 있습니다! 🥋✨
