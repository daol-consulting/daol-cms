-- 개발 단계에서 RLS 비활성화
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE sites DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_sites DISABLE ROW LEVEL SECURITY;
ALTER TABLE media DISABLE ROW LEVEL SECURITY;
ALTER TABLE content DISABLE ROW LEVEL SECURITY;

-- 기존 정책 삭제
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "DAOL admins can view all users" ON users;
DROP POLICY IF EXISTS "Users can view their own sites" ON sites;
DROP POLICY IF EXISTS "Users can create sites" ON sites;
DROP POLICY IF EXISTS "Users can update their own sites" ON sites;
DROP POLICY IF EXISTS "Users can delete their own sites" ON sites;
DROP POLICY IF EXISTS "Users can view site media" ON media;
DROP POLICY IF EXISTS "Users can upload media to their sites" ON media;
DROP POLICY IF EXISTS "Users can update their own media" ON media;
DROP POLICY IF EXISTS "Users can delete their own media" ON media;
DROP POLICY IF EXISTS "Users can view site content" ON content;
DROP POLICY IF EXISTS "Users can insert site content" ON content;
DROP POLICY IF EXISTS "Users can update site content" ON content;
DROP POLICY IF EXISTS "Users can delete site content" ON content;

-- 함수 삭제
DROP FUNCTION IF EXISTS is_daol_admin(UUID);
