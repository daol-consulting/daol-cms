-- 사용자 테이블
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) CHECK (role IN ('daol', 'client')) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 사이트 테이블
CREATE TABLE IF NOT EXISTS sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) NOT NULL,
  description TEXT,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  layout JSONB DEFAULT '{"type": "template", "templateId": "default"}',
  settings JSONB DEFAULT '{
    "seo": {"title": "", "description": "", "keywords": []},
    "analytics": {},
    "social": {},
    "maintenance": {"isMaintenanceMode": false}
  }',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 사용자-사이트 관계 테이블 (클라이언트가 접근 가능한 사이트)
CREATE TABLE IF NOT EXISTS user_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  site_id UUID REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, site_id)
);

-- 미디어 테이블
CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size BIGINT NOT NULL,
  url TEXT NOT NULL,
  alt_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 컨텐츠 테이블 (사이트의 편집 가능한 컨텐츠)
CREATE TABLE IF NOT EXISTS content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID REFERENCES sites(id) ON DELETE CASCADE NOT NULL,
  field_name VARCHAR(255) NOT NULL,
  field_type VARCHAR(50) DEFAULT 'text',
  field_label VARCHAR(255),
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(site_id, field_name)
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_sites_user_id ON sites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sites_user_id ON user_sites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sites_site_id ON user_sites(site_id);
CREATE INDEX IF NOT EXISTS idx_media_site_id ON media(site_id);
CREATE INDEX IF NOT EXISTS idx_content_site_id ON content(site_id);

-- RLS (Row Level Security) 정책 설정
-- RLS 활성화 (개발 단계에서는 비활성화)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE user_sites ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE media ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE content ENABLE ROW LEVEL SECURITY;

-- 사용자 테이블 정책
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- DAOL 관리자 정책은 별도 함수로 처리
CREATE OR REPLACE FUNCTION is_daol_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN user_id IN (
    SELECT id FROM users WHERE id = user_id AND role = 'daol'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE POLICY "DAOL admins can view all users" ON users
  FOR SELECT USING (is_daol_admin(auth.uid()));

-- 사이트 테이블 정책
CREATE POLICY "Users can view their own sites" ON sites
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM user_sites 
      WHERE user_id = auth.uid() AND site_id = sites.id
    )
  );

CREATE POLICY "DAOL admins can view all sites" ON sites
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'daol'
    )
  );

CREATE POLICY "Users can create sites" ON sites
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own sites" ON sites
  FOR UPDATE USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'daol'
    )
  );

-- 미디어 테이블 정책
CREATE POLICY "Users can view site media" ON media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sites 
      WHERE sites.id = media.site_id AND (
        sites.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM user_sites 
          WHERE user_id = auth.uid() AND site_id = sites.id
        )
      )
    )
  );

CREATE POLICY "Users can upload media to their sites" ON media
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM sites 
      WHERE sites.id = media.site_id AND sites.user_id = auth.uid()
    )
  );

-- 컨텐츠 테이블 정책
CREATE POLICY "Users can view site content" ON content
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sites 
      WHERE sites.id = content.site_id AND (
        sites.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM user_sites 
          WHERE user_id = auth.uid() AND site_id = sites.id
        )
      )
    )
  );

CREATE POLICY "Users can insert site content" ON content
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM sites 
      WHERE sites.id = content.site_id AND sites.user_id = auth.uid()
    )
  );

-- 업데이트 시간 자동 갱신 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 트리거 생성
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sites_updated_at BEFORE UPDATE ON sites
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_updated_at BEFORE UPDATE ON content
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
