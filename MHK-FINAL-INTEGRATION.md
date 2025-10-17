# MHK Taekwondo - 최종 CMS 연동 가이드

## 🎯 실제 웹사이트 연동 완료!

[MHK Taekwondo 웹사이트](https://www.mhktaekwondo.com/)를 분석하여 실제 콘텐츠와 완벽하게 매칭되는 CMS 시스템을 구축했습니다.

## 📋 연결 정보
- **실제 도메인**: `mhktaekwondo.com`
- **사이트 ID**: `b080adcd-1283-4151-9b9f-21e3456812b4`
- **클라이언트 계정**: `mhk@taekwondo.com` / `mhk123!@#`

## 🎨 실제 웹사이트 콘텐츠 매핑

### ✅ 메인 섹션
- **`hero-title-1`**: "MHK Taekwondo - Discipline, Confidence, Respect"
- **`hero-title-2`**: "MHK Taekwondo - Strong Bodies, Strong Minds, Stronger Character"
- **`hero-subtitle`**: "From young beginners to seasoned martial artists..."

### ✅ 클래스 & 스케줄
- **`schedule-title`**: "MHK Taekwondo Class Schedule"
- **`schedule-description`**: "Find the perfect class for your skill level..."
- **`classes-description`**: "Whether you are a beginner or advanced..."
- **`class-schedule`**: 실제 시간표 정보

### ✅ 특별 프로그램
- **`summer-camp-title`**: "Summer Camp"
- **`summer-camp-description`**: "Experience an unforgettable summer adventure..."

### ✅ 강사 정보
- **`instructors-title`**: "Meet Our Instructors"
- **`instructors-description`**: "Learn from certified instructors including Master Kim, Adrian, and Danny..."

### ✅ 무료 체험
- **`free-trial-title`**: "Book Free Trial"
- **`free-trial-description`**: "Experience a free trial session today..."

### ✅ 고객 리뷰
- **`testimonial-1`**: Tracy F의 리뷰
- **`testimonial-2`**: Katherine Herrera의 리뷰
- **`testimonial-3`**: Michelle West의 리뷰

### ✅ 연락처
- **`contact-phone`**: 전화번호
- **`contact-email`**: info@mhktaekwondo.com
- **`contact-address`**: 주소 정보

## 🔗 실제 웹사이트에 연동하는 방법

### 1단계: HTML에 CMS 스크립트 추가

```html
<!-- <head> 섹션에 추가 -->
<script>
window.daolCMSConfig = {
    apiUrl: 'https://your-cms-domain.com/api',  // CMS 서버 URL
    siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4',
    cacheTimeout: 5 * 60 * 1000  // 5분 캐시
};
</script>
<script src="https://your-cms-domain.com/cms-sdk.js"></script>
```

### 2단계: 편집 가능한 요소에 data 속성 추가

```html
<!-- 메인 제목들 -->
<h1 data-daol-field="hero-title-1">기본 제목 1</h1>
<h2 data-daol-field="hero-title-2">기본 제목 2</h2>
<p data-daol-field="hero-subtitle">기본 부제목</p>

<!-- 스케줄 섹션 -->
<h2 data-daol-field="schedule-title">스케줄 제목</h2>
<p data-daol-field="schedule-description">스케줄 설명</p>

<!-- 여름 캠프 -->
<h2 data-daol-field="summer-camp-title">여름 캠프 제목</h2>
<p data-daol-field="summer-camp-description">여름 캠프 설명</p>

<!-- 클래스 정보 -->
<p data-daol-field="classes-description">클래스 설명</p>

<!-- 강사 정보 -->
<h2 data-daol-field="instructors-title">강사 제목</h2>
<p data-daol-field="instructors-description">강사 설명</p>

<!-- 무료 체험 -->
<h2 data-daol-field="free-trial-title">무료 체험 제목</h2>
<p data-daol-field="free-trial-description">무료 체험 설명</p>

<!-- 고객 리뷰 -->
<div data-daol-field="testimonial-1">리뷰 1</div>
<div data-daol-field="testimonial-2">리뷰 2</div>
<div data-daol-field="testimonial-3">리뷰 3</div>

<!-- 연락처 -->
<p data-daol-field="contact-phone">전화번호</p>
<p data-daol-field="contact-email">이메일</p>
<p data-daol-field="contact-address">주소</p>
```

## 🎮 CMS 관리 방법

### 로그인
1. **CMS 대시보드**: http://localhost:3000/dashboard
2. **이메일**: `mhk@taekwondo.com`
3. **비밀번호**: `mhk123!@#`

### 콘텐츠 편집
1. MHK 태권도 사이트 → "콘텐츠 편집" 클릭
2. 편집하고 싶은 필드의 "편집" 버튼 클릭
3. 내용 수정 후 "저장" 클릭

### 새 콘텐츠 추가
1. "새 콘텐츠 추가" 버튼 클릭
2. 필드명, 타입, 라벨, 내용 입력
3. 저장

## 📱 예제 페이지

- **기본 예제**: http://localhost:3000/mhk-taekwondo-example.html
- **실제 웹사이트 스타일**: http://localhost:3000/mhk-real-website-example.html

## 🚀 배포 시 주의사항

### 개발 환경
```javascript
window.daolCMSConfig = {
    apiUrl: 'http://localhost:3000/api',
    siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4'
};
```

### 프로덕션 환경
```javascript
window.daolCMSConfig = {
    apiUrl: 'https://your-cms-domain.com/api',  // 실제 CMS 도메인
    siteId: 'b080adcd-1283-4151-9b9f-21e3456812b4'
};
```

## 🎯 실제 사용 시나리오

### 시나리오 1: 클래스 시간 변경
1. CMS 로그인
2. "클래스 시간표" 편집
3. 새로운 시간으로 수정
4. 저장 → 웹사이트에 즉시 반영

### 시나리오 2: 여름 캠프 정보 업데이트
1. CMS 로그인
2. "여름 캠프 제목" 또는 "여름 캠프 설명" 편집
3. 새로운 정보로 업데이트
4. 저장 → 웹사이트에 즉시 반영

### 시나리오 3: 새 고객 리뷰 추가
1. CMS 로그인
2. "새 콘텐츠 추가" 클릭
3. 필드명: `testimonial-4`
4. 타입: textarea
5. 라벨: "고객 리뷰 4"
6. 내용 입력 후 저장

## 🛡️ 보안 및 권한

- ✅ **자신의 사이트만 관리**: MHK 태권도 사이트만 접근 가능
- ✅ **콘텐츠 편집 권한**: 모든 텍스트, 이미지, HTML 콘텐츠 편집 가능
- ✅ **새 콘텐츠 추가**: 언제든지 새로운 필드 추가 가능
- ✅ **실시간 업데이트**: 변경사항이 웹사이트에 즉시 반영

## 📞 지원

- **CMS 대시보드**: http://localhost:3000/dashboard
- **사용자 가이드**: `MHK-CLIENT-GUIDE.md`
- **연동 가이드**: `MHK-TAEKWONDO-INTEGRATION.md`

---

## 🎉 완성!

이제 MHK 태권도 클라이언트가 실제 웹사이트의 모든 콘텐츠를 직접 관리할 수 있습니다!

- 🥋 **메인 제목**: Discipline, Confidence, Respect
- 📅 **스케줄**: 클래스 시간표
- 🏕️ **여름 캠프**: 특별 프로그램
- 👨‍🏫 **강사**: Master Kim, Adrian, Danny
- ⭐ **리뷰**: 실제 고객 후기
- 📞 **연락처**: 전화, 이메일, 주소

더 이상 웹사이트 콘텐츠 변경을 요청받을 필요가 없습니다! 🚀
