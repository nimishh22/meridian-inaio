-- Meridian: all migrations in order. Generated from supabase/migrations; paste once into Supabase SQL Editor.

-- ===================== supabase/migrations/20261102000000_init.sql =====================
-- Meridian cloud schema (Supabase PostgreSQL). Guest mode needs none of this.
-- Apply with: supabase db push   (or paste into the Supabase SQL editor)

-- 1. Learner state: one validated JSON document per user, written only by its owner.
create table if not exists public.learner_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now(),
  constraint state_is_object check (jsonb_typeof(state) = 'object'),
  constraint state_version check ((state ->> 'version') = '1'),
  constraint state_size check (pg_column_size(state) < 5 * 1024 * 1024)
);

alter table public.learner_state enable row level security;

create policy "learner_state: owner can read"   on public.learner_state for select using (auth.uid() = user_id);
create policy "learner_state: owner can insert" on public.learner_state for insert with check (auth.uid() = user_id);
create policy "learner_state: owner can update" on public.learner_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "learner_state: owner can delete" on public.learner_state for delete using (auth.uid() = user_id);

-- 2. Opt-in public profiles for the leaderboard. Only rows a user chose to publish exist here.
create table if not exists public.public_profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  handle     text not null check (handle ~ '^[A-Za-z0-9_.-]{2,24}$'),
  level      integer not null check (level between 1 and 1000),
  xp         integer not null check (xp >= 0),
  weekly_xp  integer not null check (weekly_xp >= 0),
  updated_at timestamptz not null default now()
);

alter table public.public_profiles enable row level security;

-- Owners manage their own row. Nobody reads other rows directly.
create policy "public_profiles: owner can read"   on public.public_profiles for select using (auth.uid() = user_id);
create policy "public_profiles: owner can insert" on public.public_profiles for insert with check (auth.uid() = user_id);
create policy "public_profiles: owner can update" on public.public_profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "public_profiles: owner can delete" on public.public_profiles for delete using (auth.uid() = user_id);
grant select, insert, update, delete on public.public_profiles to authenticated;

-- The leaderboard is a view exposing only call sign, level and XP (no user ids, no emails).
-- Views run with the owner's privileges, so signed-in users can read it without seeing the table.
create or replace view public.leaderboard as
  select handle, level, xp, weekly_xp, updated_at from public.public_profiles;
revoke all on public.leaderboard from anon, public;
grant select on public.leaderboard to authenticated;

create index if not exists public_profiles_weekly_idx on public.public_profiles (weekly_xp desc);

grant select, insert, update, delete on public.learner_state to authenticated;

-- ===================== supabase/migrations/20261103000000_ai_usage.sql =====================
-- Per-user daily AI companion quota. Days roll over at midnight IST.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  count   integer not null default 0 check (count >= 0),
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

-- Owners may read their own usage. There are no client write policies: only the server
-- (service role, which bypasses RLS) changes counts, through the functions below.
create policy "ai_usage: owner can read" on public.ai_usage for select using (auth.uid() = user_id);
revoke insert, update, delete on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;

create or replace function public.consume_ai_quota(p_user uuid, p_cost integer, p_limit integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day   date := (now() at time zone 'Asia/Kolkata')::date;
  v_count integer;
begin
  if p_cost <= 0 or p_limit <= 0 then
    return -1;
  end if;
  insert into public.ai_usage (user_id, day, count) values (p_user, v_day, 0)
  on conflict (user_id, day) do nothing;
  update public.ai_usage
     set count = count + p_cost
   where user_id = p_user and day = v_day and count + p_cost <= p_limit
  returning count into v_count;
  return coalesce(v_count, -1);
end;
$$;

create or replace function public.refund_ai_quota(p_user uuid, p_cost integer)
returns void
language sql
security definer
set search_path = public
as $$
  update public.ai_usage
     set count = greatest(0, count - p_cost)
   where user_id = p_user and day = (now() at time zone 'Asia/Kolkata')::date;
$$;

revoke all on function public.consume_ai_quota(uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.refund_ai_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_quota(uuid, integer, integer) to service_role;
grant execute on function public.refund_ai_quota(uuid, integer) to service_role;

-- ===================== supabase/migrations/20261104000000_entitlements.sql =====================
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

-- ===================== supabase/migrations/20261105000000_service_role_grants.sql =====================
-- Newer Supabase projects do not grant table privileges to service_role by default.
-- The server (service role key) reads/writes these tables for quotas, plans, webhooks and the leaderboard.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.learner_state   to service_role;
grant select, insert, update, delete on public.public_profiles to service_role;
grant select, insert, update, delete on public.ai_usage        to service_role;
grant select, insert, update, delete on public.entitlements    to service_role;
grant select, insert, update, delete on public.billing_events  to service_role;
grant select on public.leaderboard to service_role;
