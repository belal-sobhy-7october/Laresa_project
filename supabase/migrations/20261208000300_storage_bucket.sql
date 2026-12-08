-- Laresa — public Storage bucket for product / category / brand / user images.
--
-- Needed when the API runs on Vercel (read-only filesystem): with
-- SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set, backend/utils/imageStorage.js
-- uploads images here and saves their public URL in the DB.
--
-- Public bucket = anyone can READ an image by URL (needed for the storefront).
-- Writes need the service-role key, which only the backend has; no INSERT /
-- UPDATE / DELETE policies are created for anon/authenticated.
--
-- Guarded so the file is a no-op on plain PostgreSQL (no `storage` schema).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables
             WHERE table_schema = 'storage' AND table_name = 'buckets') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('uploads', 'uploads', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
    ON CONFLICT (id) DO UPDATE
      SET public = EXCLUDED.public,
          file_size_limit = EXCLUDED.file_size_limit,
          allowed_mime_types = EXCLUDED.allowed_mime_types;
  END IF;
END;
$$;
