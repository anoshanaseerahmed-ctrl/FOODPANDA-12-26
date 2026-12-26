-- 1Bite Food & Drinks Marketplace — PostgreSQL Schema for Supabase
-- Run this SQL in your Supabase SQL Editor when connecting a live backend.

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  default_area text default 'Karachi - DHA',
  created_at timestamptz not null default now()
);

-- 2. Restaurants & Drink Bars
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  city text not null,
  area text not null,
  cuisine_summary text not null,
  delivery_time text not null default '25-35 mins',
  delivery_fee integer not null default 99 check (delivery_fee >= 0),
  rating numeric(2,1) not null default 4.7,
  image_url text not null,
  is_featured boolean not null default false,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Menu Items (Food + Customizable Drinks)
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null,
  category text not null,
  price integer not null check (price >= 0),
  is_drink boolean not null default false,
  large_upcharge integer not null default 100 check (large_upcharge >= 0),
  image_url text not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_percent integer not null check (discount_percent between 1 and 90),
  min_order_amount integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz
);

insert into public.coupons (code, discount_percent, min_order_amount, is_active)
values ('1BITE20', 20, 0, true)
on conflict (code) do nothing;

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  restaurant_id uuid not null references public.restaurants(id) on delete restrict,
  restaurant_name text not null,
  customer_name text not null,
  customer_phone text not null,
  delivery_area text not null,
  delivery_address text not null,
  notes text,
  promo_code text,
  subtotal integer not null check (subtotal >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  gst_amount integer not null check (gst_amount >= 0),
  delivery_fee integer not null check (delivery_fee >= 0),
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'Pending' check (
    status in ('Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled')
  ),
  created_at timestamptz not null default now()
);

-- 6. Order Items (Price & Size Snapshot)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  selected_size text not null default 'Standard' check (selected_size in ('Standard', 'Regular', 'Large')),
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0)
);
