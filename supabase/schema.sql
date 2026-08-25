-- ============================================================
-- Products table
-- ============================================================
CREATE TABLE public.products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  price numeric NOT NULL,
  category text NOT NULL,
  image_url text,
  badge text,
  is_veg boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================
-- Orders table  (user_id links to Supabase auth.users)
-- ============================================================
CREATE TABLE public.orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,   -- NULL for guest orders
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text NOT NULL,
  total_amount numeric NOT NULL,
  payment_status text DEFAULT 'pending'::text NOT NULL,
  order_items jsonb NOT NULL,
  special_request text,                                         -- custom cake messages
  order_type text DEFAULT 'beverage' NOT NULL,                  -- 'cake' | 'beverage'
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Products: anyone can read
CREATE POLICY "Products are viewable by everyone."
  ON public.products FOR SELECT
  USING ( true );

-- Orders: anyone can insert (guests + logged-in users)
CREATE POLICY "Anyone can insert orders."
  ON public.orders FOR INSERT
  WITH CHECK ( true );

-- Orders: logged-in users can only read their own orders
CREATE POLICY "Users can view own orders."
  ON public.orders FOR SELECT
  USING ( auth.uid() = user_id );

-- ============================================================
-- Helper: get current user's orders (used by order tracking page)
-- ============================================================
-- Usage: SELECT * FROM public.my_orders;
CREATE OR REPLACE VIEW public.my_orders AS
  SELECT * FROM public.orders
  WHERE user_id = auth.uid()
  ORDER BY created_at DESC;
