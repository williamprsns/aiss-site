-- Free 20-minute calls booked on aiss.studio. Written only by the aiss-call Edge Function (service role).
-- The unique index stops two people taking the same time in the same second.
create table public.site_calls (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  name text not null check (char_length(name) <= 80),
  company text check (char_length(company) <= 120),
  email text not null check (char_length(email) <= 160),
  time_zone text not null default 'Europe/London',
  status text not null default 'held' check (status in ('held', 'booked', 'released')),
  event_id text,
  meet_url text,
  ip_hash text,
  created_at timestamptz not null default now()
);
create unique index site_calls_one_per_time on public.site_calls (starts_at) where status <> 'released';
create index site_calls_created on public.site_calls (created_at);

alter table public.site_calls enable row level security;
create policy "members read site_calls" on public.site_calls for select to authenticated using ((select public.is_member()));
create policy "no direct insert on site_calls" on public.site_calls for insert to authenticated, anon with check (false);
create policy "no direct update on site_calls" on public.site_calls for update to authenticated, anon using (false) with check (false);
create policy "no direct delete on site_calls" on public.site_calls for delete to authenticated, anon using (false);
revoke all on public.site_calls from anon;

comment on table public.site_calls is 'Free 20-minute calls booked on aiss.studio (aiss-call Edge Function).';
