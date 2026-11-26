-- ============================================================================
-- REVA modest-fashion ecommerce — Phase 6.2 Migration
-- Add image_url to categories table
-- ============================================================================
-- Safe, additive change:
-- 1. Adds a nullable text column `image_url` for category cover photos.
-- 2. Preserves all existing columns, constraints, primary keys, and relations.
-- 3. Does not alter existing rows or require backfilling.
-- ============================================================================

ALTER TABLE categories
ADD COLUMN IF NOT EXISTS image_url TEXT NULL;

-- Informational column comment
COMMENT ON COLUMN categories.image_url IS 'Public CDN URL for category cover image hosted in Supabase Storage';
