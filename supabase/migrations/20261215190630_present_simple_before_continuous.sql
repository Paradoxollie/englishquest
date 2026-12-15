-- Keep permanent lesson identifiers, saved quiz results and class assignments.
-- Only change the guided sequence. Course 44 still introduces the past perfect before 41.
create or replace function public.course_guided_position(p_course integer)
returns integer language sql immutable strict parallel safe security invoker set search_path = ''
as $$
  select case when p_course = 3 then 2
              when p_course = 2 then 3
              when p_course = 44 then 41
              when p_course between 41 and 43 then p_course + 1
              else p_course end;
$$;

revoke all on function public.course_guided_position(integer) from public, anon, authenticated;
grant execute on function public.course_guided_position(integer) to service_role;
