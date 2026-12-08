-- Laresa — initial schema for Supabase (Postgres 15+)
-- Mirrors backend/db/schema.sql. Idempotent: safe to run more than once.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

-- =============================================================
-- Extensions
-- =============================================================
-- Supabase keeps extensions in the `extensions` schema.
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- =============================================================
-- Users
-- =============================================================
CREATE TABLE IF NOT EXISTS users (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT NOT NULL,
  slug                    TEXT,
  email                   TEXT NOT NULL,
  phone                   TEXT,
  profile_img             TEXT,
  password                TEXT NOT NULL,
  password_changed_at     TIMESTAMPTZ,
  password_reset_code     TEXT,
  password_reset_expires  TIMESTAMPTZ,
  password_reset_verified BOOLEAN NOT NULL DEFAULT FALSE,
  role                    TEXT NOT NULL DEFAULT 'user'
                          CHECK (role IN ('user', 'manager', 'admin')),
  active                  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_uniq_idx ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS users_role_idx ON users (role);

-- =============================================================
-- Categories / Brands / Subcategories
-- =============================================================
CREATE TABLE IF NOT EXISTS categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  name_ar    TEXT,
  slug       TEXT,
  image      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS categories_name_uniq_idx ON categories (LOWER(name));
CREATE INDEX IF NOT EXISTS categories_slug_idx ON categories (slug);

CREATE TABLE IF NOT EXISTS brands (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  slug       TEXT,
  image      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS brands_name_uniq_idx ON brands (LOWER(name));

CREATE TABLE IF NOT EXISTS subcategories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  name_ar     TEXT,
  slug        TEXT,
  category_id UUID NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS subcategories_category_idx ON subcategories (category_id);
CREATE INDEX IF NOT EXISTS subcategories_slug_idx ON subcategories (slug);
CREATE UNIQUE INDEX IF NOT EXISTS subcategories_cat_name_uniq_idx ON subcategories (category_id, LOWER(name));

-- =============================================================
-- Products
-- =============================================================
CREATE TABLE IF NOT EXISTS products (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title                 TEXT NOT NULL,
  slug                  TEXT NOT NULL,
  description           TEXT NOT NULL,
  quantity              INTEGER NOT NULL DEFAULT 0,
  sold                  INTEGER NOT NULL DEFAULT 0,
  price                 NUMERIC(12, 2) NOT NULL,
  price_after_discount  NUMERIC(12, 2),
  colors                TEXT[] NOT NULL DEFAULT '{}',
  image_cover           TEXT,
  images                TEXT[] NOT NULL DEFAULT '{}',
  category_id           UUID NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
  brand_id              UUID REFERENCES brands (id) ON DELETE SET NULL,
  ratings_average       NUMERIC(3, 2) NOT NULL DEFAULT 0,
  ratings_quantity      INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT products_price_max CHECK (price <= 200000)
);

CREATE UNIQUE INDEX IF NOT EXISTS products_slug_uniq_idx ON products (slug);
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_id);
CREATE INDEX IF NOT EXISTS products_brand_idx ON products (brand_id);
CREATE INDEX IF NOT EXISTS products_price_idx ON products (price);
CREATE INDEX IF NOT EXISTS products_created_idx ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS products_title_trgm_idx ON products USING GIN (title extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_desc_trgm_idx ON products USING GIN (description extensions.gin_trgm_ops);

-- Many-to-many: product <-> subcategories
CREATE TABLE IF NOT EXISTS product_subcategories (
  product_id     UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  subcategory_id UUID NOT NULL REFERENCES subcategories (id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, subcategory_id)
);

CREATE INDEX IF NOT EXISTS product_subcategories_sub_idx ON product_subcategories (subcategory_id);

-- =============================================================
-- Reviews (+ trigger keeping product ratings in sync)
-- =============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT,
  ratings    NUMERIC(2, 1) NOT NULL CHECK (ratings >= 1 AND ratings <= 5),
  user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT reviews_one_per_user_per_product UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews (product_id);

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


CREATE OR REPLACE FUNCTION public.sync_product_ratings() RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  pid UUID := COALESCE(NEW.product_id, OLD.product_id);
BEGIN
  UPDATE public.products p SET
    ratings_average  = COALESCE((SELECT ROUND(AVG(r.ratings), 2) FROM public.reviews r WHERE r.product_id = pid), 0),
    ratings_quantity = (SELECT COUNT(*) FROM public.reviews r WHERE r.product_id = pid)
  WHERE p.id = pid;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_product_ratings ON reviews;
CREATE TRIGGER trg_sync_product_ratings
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION public.sync_product_ratings();

-- =============================================================
-- Wishlist / Addresses (one row per item — replaces Mongo arrays)
-- =============================================================
CREATE TABLE IF NOT EXISTS wishlist (
  user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS addresses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  alias       TEXT,
  details     TEXT,
  phone       TEXT,
  city        TEXT,
  postal_code TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS addresses_user_idx ON addresses (user_id);

-- =============================================================
-- Cart
-- =============================================================
CREATE TABLE IF NOT EXISTS carts (
  id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                    UUID NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  total_cart_price           NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_price_after_discount NUMERIC(12, 2),
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id    UUID NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  color      TEXT,
  price      NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS cart_items_uniq_idx
  ON cart_items (cart_id, product_id, COALESCE(color, ''));
CREATE INDEX IF NOT EXISTS cart_items_cart_idx ON cart_items (cart_id);

-- =============================================================
-- Coupons / Orders
-- =============================================================
CREATE TABLE IF NOT EXISTS coupons (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL UNIQUE,
  expire     TIMESTAMPTZ NOT NULL,
  discount   NUMERIC(5, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  tax_price           NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_price      NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_details    TEXT,
  shipping_phone      TEXT,
  shipping_city       TEXT,
  shipping_postal_code TEXT,
  total_order_price   NUMERIC(12, 2) NOT NULL,
  payment_method_type TEXT NOT NULL DEFAULT 'cash' CHECK (payment_method_type IN ('card', 'cash')),
  is_paid             BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at             TIMESTAMPTZ,
  is_delivered        BOOLEAN NOT NULL DEFAULT FALSE,
  delivered_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id      UUID REFERENCES products (id) ON DELETE SET NULL,
  product_title   TEXT,
  product_image   TEXT,
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  color           TEXT,
  price           NUMERIC(12, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);

-- =============================================================
-- updated_at triggers (after every table exists)
-- =============================================================
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'updated_at'
      AND table_name IN ('users','categories','brands','subcategories','products','reviews','carts','coupons','orders')
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I
                    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t, t);
  END LOOP;
END;
$$;
