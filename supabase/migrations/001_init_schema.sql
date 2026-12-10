-- Mầm Nhỏ: Initial PostgreSQL Schema for Supabase

-- 1. Plants (Mỗi user chỉ có tối đa 1 cây đang active tại 1 thời điểm)
create table if not exists public.plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null default 1 check (day >= 1),
  pts numeric(5,1) not null default 0 check (pts >= 0),
  used_today int not null default 0 check (used_today >= 0 and used_today <= 3),
  counted_today boolean not null default false,
  care_days int not null default 0 check (care_days >= 0),
  last_active_date date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  status text not null default 'active' check (status in ('active', 'harvested')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_one_active_plant_per_user
  on public.plants(user_id)
  where status = 'active';

-- 2. Care Logs (Nhật ký từng ngày của cây)
create table if not exists public.care_logs (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid not null references public.plants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null,
  cared boolean not null,
  message text not null,
  created_at timestamptz not null default now(),
  unique(plant_id, day)
);

-- 3. Gift Inventory (Kho quà thật - ràng buộc stock >= 0 chống âm kho)
create table if not exists public.gift_inventory (
  code text primary key,
  name text not null,
  emoji text not null,
  is_real boolean not null default true,
  stock int not null default 0 check (stock >= 0),
  weight int not null default 0
);

insert into public.gift_inventory (code, name, emoji, is_real, stock, weight) values
  ('herb_seeds', 'Gói hạt giống rau thơm', '🌿', true, 30, 30),
  ('mini_pot', 'Chậu cây mini', '🪴', true, 15, 9),
  ('flower_voucher', 'Bó hoa hoặc voucher cà phê', '💐', true, 5, 1)
on conflict (code) do nothing;

-- 4. Gift Claims (Lịch sử mở quà & thông tin nhận quà thật)
create table if not exists public.gift_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plant_id uuid not null references public.plants(id) on delete cascade,
  gift_code text not null,
  gift_name text not null,
  is_real boolean not null,
  recipient_name text,
  recipient_phone text,
  recipient_address text,
  consent_accepted boolean not null default false,
  status text not null default 'pending_info'
    check (status in ('pending_info', 'pending_review', 'shipping', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  unique(plant_id)
);

-- 5. Ad Rewards (Chống replay SSV transaction_id từ AdMob)
create table if not exists public.ad_rewards (
  transaction_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plant_id uuid not null references public.plants(id) on delete cascade,
  reward_amount numeric(3,1) not null default 0.5,
  verified_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.plants enable row level security;
alter table public.care_logs enable row level security;
alter table public.gift_inventory enable row level security;
alter table public.gift_claims enable row level security;
alter table public.ad_rewards enable row level security;

create policy "Users can view own plants" on public.plants
  for select using (auth.uid() = user_id);

create policy "Users can view own logs" on public.care_logs
  for select using (auth.uid() = user_id);

create policy "Anyone can view gift inventory" on public.gift_inventory
  for select using (true);

create policy "Users can view own claims" on public.gift_claims
  for select using (auth.uid() = user_id);
