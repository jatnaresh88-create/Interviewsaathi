-- ADDA225 Previous Papers Premium: Supabase schema
-- Run in Supabase SQL Editor before enabling Razorpay subscriptions.

create table if not exists public.paper_subscriptions (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  razorpay_subscription_id text unique not null,
  status text not null default 'created'
    check (status in ('created','authenticated','active','pending','halted','cancelled','completed','expired')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.paper_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  access_until timestamptz not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

alter table public.paper_subscriptions enable row level security;
alter table public.paper_entitlements enable row level security;
alter table public.razorpay_webhook_events enable row level security;

create policy "Users can view their paper subscription"
  on public.paper_subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can view their paper entitlement"
  on public.paper_entitlements for select
  using (auth.uid() = user_id);

-- Writes are server-only using the Supabase service-role key.
