-- PocketLedger: individual ownership with explicit item-level sharing.
-- RLS is enabled, but policies and secure share RPCs must be implemented
-- and tested before any real user data is connected.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  currency char(3) not null default 'SEK',
  created_at timestamptz not null default now()
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  name text not null,
  category text,
  payment_type text not null check (payment_type in ('fixed','variable','one_off')),
  planned_amount numeric(12,2) not null default 0 check (planned_amount >= 0),
  actual_amount numeric(12,2) not null default 0 check (actual_amount >= 0),
  reset_rule text not null default 'same_amount'
    check (reset_rule in ('same_amount','reset_to_zero','carry_over','one_off')),
  due_day int check (due_day between 1 and 31),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(12,2) check (target_amount is null or target_amount >= 0),
  monthly_contribution numeric(12,2) not null default 0 check (monthly_contribution >= 0)
);
create table public.monthly_ledgers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  month_start date not null,
  planned_income numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  unique(owner_id, month_start)
);
create table public.month_snapshots (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  month_start date not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique(owner_id, month_start)
);
create table public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  check (requester_id <> recipient_id),
  unique(requester_id, recipient_id)
);
create table public.item_shares (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  resource_type text not null check (resource_type in ('account','payment','savings_goal')),
  resource_id uuid not null,
  permission text not null check (permission in ('view','edit')),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  check (owner_id <> recipient_id)
);
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.payments enable row level security;
alter table public.savings_goals enable row level security;
alter table public.monthly_ledgers enable row level security;
alter table public.month_snapshots enable row level security;
alter table public.connections enable row level security;
alter table public.item_shares enable row level security;

-- SECURITY TODO before launch:
-- 1. Add owner-only policies for every table.
-- 2. Add recipient SELECT policies only for active item_shares.
-- 3. Add narrowly scoped edit policies for shares with permission='edit'.
-- 4. Validate resource_type/resource_id belongs to owner_id on every share.
-- 5. Restrict share creation/revocation to server-side functions.
-- 6. Test cross-user isolation, revocation and related-record leakage.
