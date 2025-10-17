-- content 테이블에 field_type과 field_label 컬럼 추가
ALTER TABLE content 
ADD COLUMN IF NOT EXISTS field_type VARCHAR(50) DEFAULT 'text',
ADD COLUMN IF NOT EXISTS field_label VARCHAR(255);
