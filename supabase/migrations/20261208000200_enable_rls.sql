-- Laresa — Row Level Security for Supabase
--
-- Why: Supabase exposes every table in `public` through its Data API
-- (PostgREST) to anyone holding the project's anon/publishable key.
-- Without RLS that would leak users.password hashes, reset codes, orders,
-- addresses, etc.
--
-- How the app works: the Express backend connects with DATABASE_URL as the
-- `postgres` role, which owns these tables, so RLS does NOT affect it. The
-- frontend never talks to Supabase directly. So the safe default is:
--   * RLS enabled on every table, with NO policies for anon/authenticated
--     (= deny all through the Data API);
--   * table privileges revoked from anon/authenticated as a second layer.
--
-- If you later want the frontend to read the catalog straight from Supabase,
-- uncomment the read-only catalog policies at the bottom (and re-grant SELECT).

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'categories', 'brands', 'subcategories', 'products',
    'product_subcategories', 'reviews', 'wishlist', 'addresses',
    'carts', 'cart_items', 'coupons', 'orders', 'order_items'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END;
$$;

-- Second layer: no direct table access for API roles (only if they exist —
-- they always do on Supabase; this keeps the file runnable on plain Postgres).
DO $$
DECLARE
  r TEXT;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END;
$$;

-- -------------------------------------------------------------------------
-- OPTIONAL (disabled): public read-only catalog through the Data API.
-- -------------------------------------------------------------------------
-- GRANT SELECT ON public.categories, public.subcategories, public.brands,
--                 public.products, public.product_subcategories, public.reviews
--   TO anon, authenticated;
-- CREATE POLICY "catalog: public read" ON public.categories            FOR SELECT TO anon, authenticated USING (true);
-- CREATE POLICY "catalog: public read" ON public.subcategories         FOR SELECT TO anon, authenticated USING (true);
-- CREATE POLICY "catalog: public read" ON public.brands                FOR SELECT TO anon, authenticated USING (true);
-- CREATE POLICY "catalog: public read" ON public.products              FOR SELECT TO anon, authenticated USING (true);
-- CREATE POLICY "catalog: public read" ON public.product_subcategories FOR SELECT TO anon, authenticated USING (true);
-- CREATE POLICY "catalog: public read" ON public.reviews               FOR SELECT TO anon, authenticated USING (true);
