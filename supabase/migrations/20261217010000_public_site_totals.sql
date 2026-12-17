-- HELD: not applied. Needs William's approval before running on the company-platform project.
-- Exposes only three aggregate figures to the public website. No client names, ids or line items.

create or replace function public.site_savings_totals()
returns table (
  saved_per_year_gbp numeric,
  hours_per_year numeric,
  confirmed_per_year_gbp numeric,
  as_of timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(sum(annual_gbp), 0) + coalesce(sum(one_off_gbp), 0),
    coalesce(sum(hours_per_year), 0),
    coalesce(sum(annual_gbp) filter (where basis = 'confirmed'), 0),
    now()
  from public.client_savings;
$$;

revoke all on function public.site_savings_totals() from public;
grant execute on function public.site_savings_totals() to anon, authenticated;

comment on function public.site_savings_totals() is
  'Aggregate savings totals for aiss.studio. Read-only, no row-level data.';
