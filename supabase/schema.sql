-- 1Bite Food & Drinks Marketplace — PostgreSQL Schema for Supabase
-- Run this SQL in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Users (extends auth.users and stores role: 'customer' | 'admin')
create table if not exists public.users (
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
  user_id uuid references public.users(id) on delete set null,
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

-- Row Level Security (RLS) Policies for MVP Testing
alter table public.users enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Users: authenticated users can read & upsert their own row
drop policy if exists "Users read own profile" on public.users;
create policy "Users read own profile" on public.users
  for select to authenticated using (auth.uid() = id);

drop policy if exists "Users insert own profile" on public.users;
create policy "Users insert own profile" on public.users
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.users;
create policy "Users update own profile" on public.users
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Public read access for storefront catalog
drop policy if exists "Public read restaurants" on public.restaurants;
create policy "Public read restaurants" on public.restaurants
  for select using (true);

drop policy if exists "Admins manage restaurants" on public.restaurants;
create policy "Admins manage restaurants" on public.restaurants
  for all to authenticated
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
  with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

drop policy if exists "Public read menu items" on public.menu_items;
create policy "Public read menu items" on public.menu_items
  for select using (true);

drop policy if exists "Admins manage menu items" on public.menu_items;
create policy "Admins manage menu items" on public.menu_items
  for all to authenticated
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
  with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

drop policy if exists "Public read coupons" on public.coupons;
create policy "Public read coupons" on public.coupons
  for select using (true);

-- Orders & Order Items: public checkout + order tracking, admin updates
drop policy if exists "Public read orders" on public.orders;
create policy "Public read orders" on public.orders
  for select using (true);

drop policy if exists "Public create orders" on public.orders;
create policy "Public create orders" on public.orders
  for insert with check (true);

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
  for update to authenticated
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
  with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

drop policy if exists "Public read order items" on public.order_items;
create policy "Public read order items" on public.order_items
  for select using (true);

drop policy if exists "Public create order items" on public.order_items;
create policy "Public create order items" on public.order_items
  for insert with check (true);
