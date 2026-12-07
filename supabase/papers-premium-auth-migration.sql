-- Run after previous-papers-premium.sql in Supabase SQL Editor.
-- Webhook writes are server-side only; browser users can only read their own status.
alter table public.paper_subscriptions
  add column if not exists updated_at timestamptz not null default now();

alter table public.paper_entitlements
  add column if not exists updated_at timestamptz not null default now();

alter table public.razorpay_webhook_events enable row level security;

-- Prevent browser-side writes. Service-role server calls bypass RLS.
revoke insert, update, delete on public.paper_subscriptions from anon, authenticated;
revoke insert, update, delete on public.paper_entitlements from anon, authenticated;
revoke all on public.razorpay_webhook_events from anon, authenticated;

-- Authenticated users may inspect only their own subscription and entitlement.
drop policy if exists "Users can view their paper subscription" on public.paper_subscriptions;
create policy "Users can view their paper subscription"
  on public.paper_subscriptions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can view their paper entitlement" on public.paper_entitlements;
create policy "Users can view their paper entitlement"
  on public.paper_entitlements for select to authenticated
  using (auth.uid() = user_id);
