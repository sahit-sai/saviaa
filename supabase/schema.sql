-- ============================================================================
-- SAVIAA Couture E-Commerce & Tailoring Platform — Supabase PostgreSQL Schema
-- Adheres to PostgreSQL best-practices: TIMESTAMPTZ, NUMERIC, BIGINT IDENTITY, FK indexing
-- ============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'tailor', 'admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS users_phone_idx ON users (phone);

-- 2. Collections Table
CREATE TABLE IF NOT EXISTS collections (
  collection_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS collections_slug_idx ON collections (slug);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  product_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  collection_id BIGINT REFERENCES collections(collection_id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL,
  fabric TEXT NOT NULL,
  embroidery TEXT NOT NULL,
  color TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT 'Custom-Available',
  images TEXT[] NOT NULL DEFAULT '{}',
  attributes JSONB NOT NULL DEFAULT '{}',
  in_stock BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_collection_id_idx ON products (collection_id);
CREATE INDEX IF NOT EXISTS products_slug_idx ON products (slug);
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);
CREATE INDEX IF NOT EXISTS products_price_idx ON products (price);
CREATE INDEX IF NOT EXISTS products_attributes_gin ON products USING GIN (attributes);

-- 4. SAVIAA Fabric Catalog Table
CREATE TABLE IF NOT EXISTS fabric_catalog (
  fabric_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  material TEXT NOT NULL,
  price_per_meter NUMERIC(10,2) NOT NULL CHECK (price_per_meter > 0),
  image_url TEXT NOT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Saved Measurement Profiles Table (28-Point Fitting Data)
CREATE TABLE IF NOT EXISTS measurement_profiles (
  profile_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  profile_name TEXT NOT NULL,
  bust NUMERIC(5,2) NOT NULL,
  waist NUMERIC(5,2) NOT NULL,
  blouse_length NUMERIC(5,2) NOT NULL,
  shoulder NUMERIC(5,2) NOT NULL,
  front_neck_depth NUMERIC(5,2) NOT NULL,
  back_neck_depth NUMERIC(5,2) NOT NULL,
  sleeve_length NUMERIC(5,2) NOT NULL,
  sleeve_round NUMERIC(5,2) NOT NULL,
  arm_hole NUMERIC(5,2) NOT NULL,
  additional_specs JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS measurement_profiles_user_id_idx ON measurement_profiles (user_id);

-- 6. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
  profile_id BIGINT REFERENCES measurement_profiles(profile_id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'PLACED' CHECK (status IN ('PLACED', 'MEASUREMENTS_CONFIRMED', 'IN_PRODUCTION', 'STITCHING_COMPLETE', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  shipping_address JSONB NOT NULL,
  razorpay_payment_id TEXT,
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders (user_id);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at);

-- 7. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  item_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products(product_id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  customization_details JSONB NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id);
CREATE INDEX IF NOT EXISTS order_items_product_id_idx ON order_items (product_id);

-- 8. Doorstep Tailor Fitting Bookings Table
CREATE TABLE IF NOT EXISTS tailor_bookings (
  booking_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT REFERENCES orders(order_id) ON DELETE SET NULL,
  user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  visit_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  tailor_name TEXT DEFAULT 'Apparao (Master Tailor)',
  status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'TAILOR_DISPATCHED', 'COMPLETED', 'RESCHEDULED', 'CANCELLED')),
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tailor_bookings_user_id_idx ON tailor_bookings (user_id);
CREATE INDEX IF NOT EXISTS tailor_bookings_visit_date_idx ON tailor_bookings (visit_date);

-- 9. Saved Wishlist Items Table
CREATE TABLE IF NOT EXISTS wishlist_items (
  wishlist_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_user_product_wishlist UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS wishlist_items_user_id_idx ON wishlist_items (user_id);
