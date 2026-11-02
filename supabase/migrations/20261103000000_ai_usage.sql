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
