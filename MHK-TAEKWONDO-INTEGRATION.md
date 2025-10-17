# MHK 태권도 웹사이트 - DAOL CMS 연동 가이드

## 📋 사이트 정보
- **사이트명**: MHK 태권도
- **도메인**: mhk-taekwondo.com
- **사이트 ID**: `b080adcd-1283-4151-9b9f-21e3456812b4`
- **CMS 대시보드**: http://localhost:3000/dashboard

## 🚀 연동 방법

### 1단계: HTML에 CMS 스크립트 추가

클라이언트의 Vercel 프로젝트 HTML 파일에 다음 코드를 추가하세요:

```html
<!-- HTML <head> 섹션에 추가 -->
<script>
window.daolCMSConfig = {
    apiUrl: 'https://your-cms-domain.com/api',  // CMS 서버 URL
    siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4',  // 위의 사이트 ID
    cacheTimeout: 5 * 60 * 1000  // 5분 캐시
};
</script>
<script src="https://your-cms-domain.com/cms-sdk.js"></script>
```

### 2단계: 편집 가능한 요소에 data 속성 추가

편집하고 싶은 HTML 요소에 `data-daol-field="필드명"` 속성을 추가하세요:

```html
<!-- 예시: 메인 제목 -->
<h1 data-daol-field="main-title">기본 제목</h1>

<!-- 예시: 부제목 -->
<p data-daol-field="main-subtitle">기본 부제목입니다.</p>

<!-- 예시: 이미지 -->
<img data-daol-field="hero-image" src="default-image.jpg" alt="메인 이미지">

<!-- 예시: 팝업 내용 -->
<div class="popup" style="display: none;">
    <h2 data-daol-field="popup-title">팝업 제목</h2>
    <p data-daol-field="popup-message">팝업 메시지입니다.</p>
</div>
```

### 3단계: CMS에서 콘텐츠 관리

1. **CMS 대시보드 접속**: http://localhost:3000/dashboard
2. **로그인**: 제공받은 계정으로 로그인
3. **MHK 태권도 사이트 선택**: "콘텐츠 편집" 버튼 클릭
4. **콘텐츠 추가/편집**: 
   - 필드명: HTML의 `data-daol-field` 값과 일치해야 함
   - 필드 타입: text, textarea, html, image 중 선택
   - 필드 라벨: 관리자가 보는 이름
   - 내용: 실제 표시될 콘텐츠

## 📝 권장 필드명 및 타입

### 메인 페이지
- `main-title` (text): 메인 제목
- `main-subtitle` (textarea): 메인 부제목
- `hero-image` (image): 히어로 섹션 이미지
- `about-text` (textarea): 소개글

### 클래스 정보
- `class-title` (text): 클래스 제목
- `class-description` (textarea): 클래스 설명
- `class-schedule` (textarea): 시간표
- `class-image` (image): 클래스 이미지

### 연락처 정보
- `contact-phone` (text): 전화번호
- `contact-email` (text): 이메일
- `contact-address` (textarea): 주소

### 팝업/공지사항
- `popup-title` (text): 팝업 제목
- `popup-message` (textarea): 팝업 내용
- `popup-image` (image): 팝업 이미지

## 🎨 HTML 예시

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MHK 태권도</title>
    
    <!-- DAOL CMS 설정 -->
    <script>
        window.daolCMSConfig = {
            apiUrl: 'https://your-cms-domain.com/api',
            siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4',
            cacheTimeout: 5 * 60 * 1000
        };
    </script>
    <script src="https://your-cms-domain.com/cms-sdk.js"></script>
</head>
<body>
    <!-- 히어로 섹션 -->
    <section class="hero">
        <img data-daol-field="hero-image" src="default-hero.jpg" alt="태권도">
        <h1 data-daol-field="main-title">MHK 태권도원에 오신 것을 환영합니다</h1>
        <p data-daol-field="main-subtitle">전통 태권도와 현대 무술의 조화</p>
    </section>

    <!-- 소개 섹션 -->
    <section class="about">
        <h2>태권도원 소개</h2>
        <p data-daol-field="about-text">우리 태권도원은...</p>
    </section>

    <!-- 클래스 정보 -->
    <section class="classes">
        <h2 data-daol-field="class-title">클래스 안내</h2>
        <p data-daol-field="class-description">다양한 클래스를 제공합니다.</p>
        <img data-daol-field="class-image" src="default-class.jpg" alt="클래스">
    </section>

    <!-- 연락처 -->
    <section class="contact">
        <h2>연락처</h2>
        <p>전화: <span data-daol-field="contact-phone">000-0000-0000</span></p>
        <p>이메일: <span data-daol-field="contact-email">info@mhk-taekwondo.com</span></p>
        <p data-daol-field="contact-address">주소: 서울시...</p>
    </section>

    <!-- 팝업 -->
    <div id="popup" class="popup" style="display: none;">
        <div class="popup-content">
            <h2 data-daol-field="popup-title">중요 공지</h2>
            <p data-daol-field="popup-message">새로운 프로그램이 시작됩니다!</p>
            <button onclick="closePopup()">닫기</button>
        </div>
    </div>
</body>
</html>
```

## 🔧 고급 기능

### 팝업 자동 표시
```javascript
// 페이지 로드 후 3초 뒤 팝업 표시
setTimeout(() => {
    document.getElementById('popup').style.display = 'flex';
}, 3000);
```

### 캐시 무시 (개발 중)
```javascript
// 개발 중 캐시를 무시하려면
window.daolCMSConfig.cacheTimeout = 0;
```

### 특정 필드만 업데이트
```javascript
// 특정 필드의 콘텐츠만 가져오기
const title = await window.daolCMS.getField('main-title');
console.log(title);
```

## 🚨 주의사항

1. **사이트 ID 보안**: 사이트 ID는 공개되어도 되지만, CMS 관리자 계정은 안전하게 보관하세요.

2. **캐시**: 변경사항이 즉시 반영되지 않을 수 있습니다 (기본 5분 캐시).

3. **이미지**: 이미지 URL은 완전한 URL이어야 합니다 (예: https://example.com/image.jpg).

4. **HTML 콘텐츠**: HTML 타입을 사용할 때는 XSS 공격에 주의하세요.

## 📞 지원

문제가 발생하면 DAOL 팀에 연락하세요:
- 이메일: support@daol.com
- CMS 대시보드: http://localhost:3000/dashboard
