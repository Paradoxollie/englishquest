create function public.record_site_visit(
  p_visitor_hash text,
  p_path text,
  p_user_agent text,
  p_referrer text
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  visit_time timestamptz;
begin
  -- Serialize matching visits without locking unrelated pages or networks.
  perform pg_advisory_xact_lock(hashtextextended(p_visitor_hash || ':' || p_path, 0));
  visit_time := clock_timestamp();

  if exists (
    select 1 from public.site_visits
    where visitor_hash = p_visitor_hash and path = p_path
      and visited_at >= visit_time - interval '30 seconds'
  ) then
    return false;
  end if;

  insert into public.site_visits (visitor_hash, path, user_agent, referrer, visited_at, visit_date)
  values (p_visitor_hash, p_path, p_user_agent, p_referrer, visit_time, (visit_time at time zone 'UTC')::date);
  return true;
end;
$$;

revoke all on function public.record_site_visit(text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_site_visit(text, text, text, text) to service_role;
