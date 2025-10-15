-- 테스트 사용자 생성
INSERT INTO users (id, email, name, role, is_active)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'admin@daol.com', 'DAOL 관리자', 'daol', true),
  ('22222222-2222-2222-2222-222222222222', 'client1@example.com', '클라이언트 A', 'client', true),
  ('33333333-3333-3333-3333-333333333333', 'client2@example.com', '클라이언트 B', 'client', true)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- 테스트 사이트 생성
INSERT INTO sites (id, name, domain, description, user_id, layout, settings)
VALUES 
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '클라이언트 A 사이트',
    'client-a.daol.com',
    '첫 번째 클라이언트 사이트',
    '22222222-2222-2222-2222-222222222222',
    '{"type": "custom", "customLayout": {"sections": [{"id": "header", "type": "header", "content": {"logo": "", "navigation": []}, "position": 1, "visible": true}, {"id": "hero", "type": "hero", "content": {"title": "", "subtitle": "", "backgroundImage": ""}, "position": 2, "visible": true}], "styles": {"primaryColor": "#3B82F6", "secondaryColor": "#1E40AF", "fontFamily": "Inter"}}}',
    '{"seo": {"title": "클라이언트 A 사이트", "description": "클라이언트 A의 웹사이트", "keywords": ["웹사이트", "클라이언트"]}, "analytics": {}, "social": {}, "maintenance": {"isMaintenanceMode": false}}'
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '클라이언트 B 사이트',
    'client-b.daol.com',
    '두 번째 클라이언트 사이트',
    '33333333-3333-3333-3333-333333333333',
    '{"type": "template", "templateId": "default"}',
    '{"seo": {"title": "클라이언트 B 사이트", "description": "클라이언트 B의 웹사이트", "keywords": ["웹사이트", "클라이언트"]}, "analytics": {}, "social": {}, "maintenance": {"isMaintenanceMode": false}}'
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  domain = EXCLUDED.domain,
  description = EXCLUDED.description,
  user_id = EXCLUDED.user_id,
  layout = EXCLUDED.layout,
  settings = EXCLUDED.settings;

-- 사용자-사이트 관계 설정
INSERT INTO user_sites (user_id, site_id)
VALUES 
  ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('33333333-3333-3333-3333-333333333333', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')
ON CONFLICT (user_id, site_id) DO NOTHING;
