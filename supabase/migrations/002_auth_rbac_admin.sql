-- Mầm Nhỏ: Authentication, Role-Based Access Control (RBAC) & Admin Catalog Management

-- 1. User Profiles & Role/Permissions
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text not null default 'Người chơi',
  role text not null default 'user' check (role in ('user', 'admin')),
  permissions jsonb not null default '{
    "manageFlowers": false,
    "manageItems": false,
    "manageClaims": false,
    "useDemoTools": false
  }'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper function to check active admin role
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role = 'admin' and is_active = true
  );
$$;

-- 2. Managed Flowers Catalog (Admin can add/edit/activate/deactivate flowers)
create table if not exists public.flowers_catalog (
  code text primary key,
  name text not null,
  emoji text not null default '🌼',
  rarity text not null default 'common' check (rarity in ('common', 'rare', 'epic')),
  shape text not null default 'daisy',
  petal_color text not null default '#FFFFFF',
  petal_accent text not null default '#EAE6DC',
  center_color text not null default '#F5C542',
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Row Level Security
alter table public.profiles enable row level security;
alter table public.flowers_catalog enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "Admins can update profiles & permissions" on public.profiles
  for update using (public.is_admin(auth.uid()));

create policy "Anyone can view active flowers" on public.flowers_catalog
  for select using (is_active = true or public.is_admin(auth.uid()));

create policy "Admins can manage flowers catalog" on public.flowers_catalog
  for all using (public.is_admin(auth.uid()));

create policy "Admins can manage gift inventory" on public.gift_inventory
  for all using (public.is_admin(auth.uid()));

create policy "Admins can manage all gift claims" on public.gift_claims
  for all using (public.is_admin(auth.uid()));
