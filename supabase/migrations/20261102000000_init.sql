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
