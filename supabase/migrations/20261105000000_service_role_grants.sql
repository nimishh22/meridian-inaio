-- Newer Supabase projects do not grant table privileges to service_role by default.
-- The server (service role key) reads/writes these tables for quotas, plans, webhooks and the leaderboard.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.learner_state   to service_role;
grant select, insert, update, delete on public.public_profiles to service_role;
grant select, insert, update, delete on public.ai_usage        to service_role;
grant select, insert, update, delete on public.entitlements    to service_role;
grant select, insert, update, delete on public.billing_events  to service_role;
grant select on public.leaderboard to service_role;
