// 사이트 관련 타입
export interface Site {
  id: string;
  name: string;
  domain: string;
  description?: string;
  layout: SiteLayout;
  settings: SiteSettings;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

// 사이트 레이아웃 타입 (기존 사이트와의 호환성)
export interface SiteLayout {
  type: 'template' | 'custom';
  templateId?: string;
  customLayout?: {
    sections: LayoutSection[];
    styles: LayoutStyles;
  };
}

// 레이아웃 섹션
export interface LayoutSection {
  id: string;
  type: 'header' | 'hero' | 'content' | 'gallery' | 'footer';
  content: any; // 유연한 컨텐츠 구조
  position: number;
  visible: boolean;
}

// 레이아웃 스타일
export interface LayoutStyles {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  customCSS?: string;
}

// 사이트 설정
export interface SiteSettings {
  seo: SEOSettings;
  analytics: AnalyticsSettings;
  social: SocialSettings;
  maintenance: MaintenanceSettings;
}

// SEO 설정
export interface SEOSettings {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  canonicalUrl?: string;
}

// 분석 설정
export interface AnalyticsSettings {
  googleAnalytics?: string;
  facebookPixel?: string;
  customScripts?: string[];
}

// 소셜 설정
export interface SocialSettings {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
}

// 유지보수 설정
export interface MaintenanceSettings {
  isMaintenanceMode: boolean;
  maintenanceMessage?: string;
}

// 페이지 관련 타입
export interface Page {
  id: string;
  siteId: string;
  title: string;
  slug: string;
  content: PageContent;
  seo: SEOSettings;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 페이지 컨텐츠 (유연한 구조)
export interface PageContent {
  blocks: ContentBlock[];
  layout: string;
}

// 컨텐츠 블록
export interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'video' | 'gallery' | 'button' | 'form';
  data: any;
  position: number;
}

// 미디어 관련 타입
export interface Media {
  id: string;
  siteId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  alt?: string;
  createdAt: Date;
}

// 사용자 관련 타입
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'daol' | 'client';
  sites: string[]; // 접근 가능한 사이트 ID 배열
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}

// 사용자 세션
export interface UserSession {
  user: User;
  token: string;
  expiresAt: Date;
}

// 권한 관련 타입
export interface Permission {
  resource: 'sites' | 'media' | 'users' | 'settings';
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

// 역할별 권한 정의
export const ROLE_PERMISSIONS: Record<User['role'], Permission[]> = {
  daol: [
    { resource: 'sites', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'media', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'users', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'settings', actions: ['create', 'read', 'update', 'delete'] }
  ],
  client: [
    { resource: 'sites', actions: ['read', 'update'] },
    { resource: 'media', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'settings', actions: ['read', 'update'] }
  ]
};

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 사이트 연결을 위한 API 타입
export interface SiteConnection {
  siteId: string;
  apiKey: string;
  webhookUrl: string;
  status: 'connected' | 'disconnected' | 'error';
}
