-- Paid plans. Rows are written only by the server (service role) from verified Razorpay events.
create table if not exists public.entitlements (
  user_id                  uuid primary key references auth.users (id) on delete cascade,
  tier                     text not null default 'free' check (tier in ('free', 'pro', 'elite')),
  source                   text check (source in ('subscription', 'pass')),
  razorpay_subscription_id text,
  razorpay_payment_id      text,
  status                   text,
  current_period_end       timestamptz,
  cancel_at_period_end     boolean not null default false,
  updated_at               timestamptz not null default now()
);

create index if not exists entitlements_subscription_idx on public.entitlements (razorpay_subscription_id);

alter table public.entitlements enable row level security;
create policy "entitlements: owner can read" on public.entitlements for select using (auth.uid() = user_id);
revoke insert, update, delete on public.entitlements from anon, authenticated;
grant select on public.entitlements to authenticated;

-- Processed webhook events, for idempotency (Razorpay may deliver an event more than once).
create table if not exists public.billing_events (
  event_id    text primary key,
  event       text not null,
  received_at timestamptz not null default now()
);
alter table public.billing_events enable row level security; -- no policies: service role only
revoke all on public.billing_events from anon, authenticated;

-- Effective tier, mirroring src/lib/tier.ts (expired, halted or unknown status = free).
create or replace function public.tier_of(p_user uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case
      when e.tier <> 'free'
       and e.status in ('active', 'authenticated', 'charged', 'paid', 'cancelled', 'completed', 'pending')
       and coalesce(e.current_period_end, case when e.source = 'pass' then timestamptz '2026-12-14 23:59:59+05:30' end) > now()
      then e.tier else 'free' end
    from public.entitlements e where e.user_id = p_user
  ), 'free');
$$;
revoke all on function public.tier_of(uuid) from public, anon;
grant execute on function public.tier_of(uuid) to authenticated, service_role;

-- Cloud sync is a paid feature: only Pro/Elite may write learner_state. Reads stay owner-only.
drop policy if exists "learner_state: owner can insert" on public.learner_state;
drop policy if exists "learner_state: owner can update" on public.learner_state;
create policy "learner_state: paid owner can insert" on public.learner_state for insert
  with check (auth.uid() = user_id and public.tier_of(auth.uid()) in ('pro', 'elite'));
create policy "learner_state: paid owner can update" on public.learner_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and public.tier_of(auth.uid()) in ('pro', 'elite'));

-- The leaderboard is Elite: only Elite members may publish a row. Reads go through /api/leaderboard.
drop policy if exists "public_profiles: owner can insert" on public.public_profiles;
drop policy if exists "public_profiles: owner can update" on public.public_profiles;
create policy "public_profiles: elite owner can insert" on public.public_profiles for insert
  with check (auth.uid() = user_id and public.tier_of(auth.uid()) = 'elite');
create policy "public_profiles: elite owner can update" on public.public_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and public.tier_of(auth.uid()) = 'elite');
revoke select on public.leaderboard from authenticated;
