-- Mầm Nhỏ: Multiplayer Seed Exchange Board (Chợ trao đổi hạt giống)

create table if not exists public.seed_trades (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  seller_name text not null,
  offer_flower_code text not null,
  want_flower_code text not null,
  note text not null default '',
  status text not null default 'open' check (status in ('open', 'completed', 'cancelled')),
  buyer_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_seed_trades_open
  on public.seed_trades(status, created_at desc);

alter table public.seed_trades enable row level security;

create policy "Anyone can view open seed trades" on public.seed_trades
  for select using (status = 'open' or auth.uid() = seller_id or auth.uid() = buyer_id);

create policy "Authenticated users can post trades" on public.seed_trades
  for insert with check (auth.uid() = seller_id);

create policy "Sellers can cancel own open trades" on public.seed_trades
  for update using (auth.uid() = seller_id and status = 'open');
