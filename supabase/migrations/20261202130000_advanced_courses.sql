-- Chapters 6 and 7 use the existing course, exam, and learner records.
-- Course numbers are stable external IDs. Teach chronology (44) before 41–43.
create or replace function public.course_guided_position(p_course integer)
returns integer language sql immutable strict parallel safe set search_path = ''
as $$
  select case when p_course = 44 then 41
              when p_course between 41 and 43 then p_course + 1
              else p_course end;
$$;
revoke all on function public.course_guided_position(integer) from public, anon, authenticated;
grant execute on function public.course_guided_position(integer) to service_role;

alter table public.chapter_exams
  drop constraint chapter_exams_chapter_check,
  add constraint chapter_exams_chapter_check check (chapter between 1 and 7);

alter table public.class_assignments
  drop constraint class_assignments_course_id_check,
  add constraint class_assignments_course_id_check check (course_id between 1 and 70);

alter table public.learner_quizzes
  drop constraint learner_quizzes_course_number_check,
  add constraint learner_quizzes_course_number_check check (course_number between 1 and 70);

alter table public.learner_readings
  drop constraint learner_readings_course_number_check,
  add constraint learner_readings_course_number_check check (course_number between 1 and 70);

create or replace function public.complete_course_mission_and_grant_rewards(
  p_user_id uuid, p_course_id uuid, p_reward_xp integer, p_reward_gold integer
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_profile public.profiles%rowtype;
  v_progress public.user_course_progress%rowtype;
  v_course_number integer;
  v_xp integer;
  v_gold integer;
  v_level integer;
begin
  if p_reward_xp is null or p_reward_gold is null or p_reward_xp < 0 or p_reward_gold < 0 then
    raise exception 'Invalid course reward';
  end if;
  select * into v_profile from public.profiles where id = p_user_id for update;
  if not found then raise exception 'Profile not found'; end if;
  select * into v_progress from public.user_course_progress
    where user_id = p_user_id and course_id = p_course_id for update;
  if not found then raise exception 'Progress entry not found'; end if;
  if v_progress.status = 'completed' then
    return jsonb_build_object('granted', false, 'level', coalesce(v_profile.level, 1), 'previousLevel', coalesce(v_profile.level, 1));
  end if;
  select course_number into v_course_number from public.courses where id = p_course_id;
  if v_course_number is null then raise exception 'Course not found'; end if;
  if v_progress.status = 'locked' and v_course_number <> 1 and not exists (
    select 1 from public.user_course_progress p join public.courses c on c.id = p.course_id
      where p.user_id = p_user_id and public.course_guided_position(c.course_number) = public.course_guided_position(v_course_number) - 1 and p.status = 'completed'
  ) then raise exception 'Course is locked'; end if;
  v_xp := coalesce(v_profile.xp, 0) + p_reward_xp;
  v_gold := coalesce(v_profile.gold, 0) + p_reward_gold;
  v_level := 1 + greatest(0, v_xp) / 200;
  update public.profiles set xp = v_xp, gold = v_gold, level = v_level, updated_at = now() where id = p_user_id;
  update public.user_course_progress set status = 'completed', completed_at = now(), updated_at = now() where id = v_progress.id;
  update public.user_course_progress p set status = 'unlocked', updated_at = now()
    from public.courses c where p.course_id = c.id and public.course_guided_position(c.course_number) = public.course_guided_position(v_course_number) + 1
    and p.user_id = p_user_id and p.status = 'locked';
  return jsonb_build_object('granted', true, 'level', v_level, 'previousLevel', coalesce(v_profile.level, 1));
end;
$$;

create or replace function public.record_chapter_exam_and_grant_rewards(
  p_user_id uuid,
  p_chapter integer,
  p_correct integer,
  p_total integer,
  p_reward_xp integer,
  p_reward_gold integer
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_profile record;
  v_exam public.chapter_exams%rowtype;
  v_first_pass boolean;
  v_xp integer;
  v_gold integer;
  v_level integer;
  v_now timestamptz := now();
begin
  if p_user_id is null or p_chapter is null or p_chapter not between 1 and 7
    or p_correct is null or p_total is null or p_total <> 15
    or p_correct < 0 or p_correct > p_total
    or p_reward_xp is null or p_reward_gold is null
    or p_reward_xp < 0 or p_reward_gold < 0 then
    raise exception 'Invalid chapter exam result' using errcode = '22023';
  end if;

  -- Même ordre de verrouillage que les récompenses de cours.
  select id, xp, gold, level into v_profile
  from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'Profile not found' using errcode = 'P0002';
  end if;

  insert into public.chapter_exams (user_id, chapter)
  values (p_user_id, p_chapter)
  on conflict (user_id, chapter) do nothing;

  select * into v_exam from public.chapter_exams
  where user_id = p_user_id and chapter = p_chapter for update;
  v_first_pass := p_correct >= 12 and v_exam.passed_at is null;

  update public.chapter_exams
  set best_correct = greatest(best_correct, p_correct), total = p_total,
      attempts = attempts + 1,
      passed_at = case when v_first_pass then v_now else passed_at end,
      updated_at = v_now
  where id = v_exam.id;

  if v_first_pass then
    v_xp := coalesce(v_profile.xp, 0) + p_reward_xp;
    v_gold := coalesce(v_profile.gold, 0) + p_reward_gold;
    v_level := 1 + greatest(0, v_xp) / 200;
    update public.profiles
    set xp = v_xp, gold = v_gold, level = v_level, updated_at = v_now
    where id = p_user_id;
  end if;

  return jsonb_build_object(
    'saved', true,
    'firstPass', v_first_pass,
    'rewards', jsonb_build_object(
      'xp', case when v_first_pass then p_reward_xp else 0 end,
      'gold', case when v_first_pass then p_reward_gold else 0 end
    ),
    'newLevel', case when v_first_pass and v_level > coalesce(v_profile.level, 1) then v_level else null end
  );
end;
$$;

create or replace function public.import_guest_quiz_results(p_user_id uuid, p_results jsonb)
returns void language plpgsql security invoker set search_path = ''
as $$
declare
  v_item record;
  v_course public.courses%rowtype;
  v_progress public.user_course_progress%rowtype;
  v_total integer; v_score integer;
begin
  if p_results is null or jsonb_typeof(p_results) <> 'array' or jsonb_array_length(p_results) > 70 then raise exception 'Invalid quiz results'; end if;
  perform 1 from public.profiles where id = p_user_id for update;
  if not found then raise exception 'Profile not found'; end if;
  for v_item in select * from jsonb_to_recordset(p_results) as r(course int, score int) order by public.course_guided_position(course) loop
    if v_item.course is null or v_item.course not between 1 and 70 or v_item.score not between 8 and 10 or v_item.score is null then
      raise exception 'Invalid guest quiz';
    end if;
    select * into strict v_course from public.courses where course_number = v_item.course;
    select * into strict v_progress from public.user_course_progress where course_id=v_course.id and user_id=p_user_id for update;
    v_total := 0; v_score := 0;
    if v_progress.best_score >= 9000000 then
      v_total := ((v_progress.best_score - 9000000) % 1000000) / 1000;
      v_score := v_progress.best_score % 1000;
    end if;
    if v_total = 0 or v_item.score * v_total > 10 * v_score
        or (v_item.score * v_total = 10 * v_score and v_item.score > v_score) then
      update public.user_course_progress set best_score = 10010000 + v_item.score where id=v_progress.id;
    end if;
    if v_progress.status in ('unlocked','in_progress') or v_item.course = 1 then
      perform public.complete_course_mission_and_grant_rewards(p_user_id,v_course.id,v_course.reward_xp,v_course.reward_gold);
    end if;
  end loop;
end;
$$;

create or replace function public.apply_verified_placement(
  p_user_id uuid, p_chapter integer, p_results jsonb
) returns integer language plpgsql security invoker set search_path = ''
as $$
declare
  v_chapter integer; v_first integer; v_course public.courses%rowtype;
  v_progress public.user_course_progress%rowtype; v_total integer; v_score integer;
begin
  if p_chapter is null or p_chapter not between 1 and 7 then raise exception 'Invalid placement chapter'; end if;
  select greatest(coalesce(placement_chapter,1),p_chapter) into strict v_chapter
    from public.profiles where id = p_user_id for update;
  select course_number into v_first from public.courses
    where public.course_guided_position(course_number) = 1 + (v_chapter-1)*10;
  if not exists(select 1 from public.courses where course_number = v_first) then raise exception 'Placement course missing'; end if;
  perform public.import_guest_quiz_results(p_user_id,p_results);
  for v_course in select * from public.courses where course_number between 1 and 70 order by public.course_guided_position(course_number) loop
    select * into strict v_progress from public.user_course_progress
      where user_id=p_user_id and course_id=v_course.id for update;
    if v_progress.status = 'completed' then continue; end if;
    if v_course.course_number = v_first and v_progress.status = 'locked' then
      update public.user_course_progress set status='unlocked',updated_at=now() where id=v_progress.id;
      v_progress.status := 'unlocked';
    end if;
    v_total := 0; v_score := 0;
    if v_progress.best_score >= 9000000 then
      v_total := ((v_progress.best_score-9000000) % 1000000) / 1000;
      v_score := v_progress.best_score % 1000;
    end if;
    if v_total > 0 and v_score*5 >= v_total*4
       and (public.course_guided_position(v_course.course_number) < public.course_guided_position(v_first) or v_progress.status in ('unlocked','in_progress')) then
      -- The prerequisites are acquired by placement; this specific quiz was passed.
      if v_progress.status = 'locked' then
        update public.user_course_progress set status='unlocked' where id=v_progress.id;
      end if;
      perform public.complete_course_mission_and_grant_rewards(p_user_id,v_course.id,v_course.reward_xp,v_course.reward_gold);
    elsif public.course_guided_position(v_course.course_number) < public.course_guided_position(v_first) then
      -- Keep previous reading/quiz data distinguishable from a played mission.
      update public.user_course_progress set status='completed',
        best_score=case when best_score>=9000000 then best_score+10000000 else 8000000 end,
        completed_at=now(),updated_at=now() where id=v_progress.id;
    end if;
  end loop;
  update public.profiles set placement_chapter=v_chapter,placement_at=now()
    where id=p_user_id and (placement_at is null or placement_chapter is distinct from v_chapter);
  return v_chapter;
end;
$$;

create or replace function public.record_learning_checkpoint(p_user uuid, p_course integer, p_attempt uuid, p_score integer, p_total integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
  progress public.user_course_progress%rowtype;
  prior public.learner_quizzes%rowtype;
  eligible boolean;
  encoded integer;
  best integer := 0;
  denominator integer := 0;
begin
  if p_course is null or p_course not between 1 and 70 or not exists(select 1 from public.courses where course_number=p_course)
     or (p_attempt is null and (p_score is not null or p_total is not null))
     or (p_attempt is not null and (p_total is null or p_score is null or p_total not between 1 and 999 or p_score not between 0 and p_total)) then
    raise exception 'Invalid course checkpoint';
  end if;
  select p.* into progress from public.user_course_progress p join public.courses c on c.id=p.course_id
    where p.user_id=p_user and c.course_number=p_course for update of p;
  eligible := coalesce(progress.status in ('unlocked','in_progress','completed'), false);
  if p_attempt is not null then
    insert into public.learner_quizzes(user_id,attempt_id,course_number,score,total,for_mission)
    values(p_user,p_attempt,p_course,p_score,p_total,eligible) on conflict do nothing;
    if not found then
      select * into strict prior from public.learner_quizzes where user_id=p_user and attempt_id=p_attempt;
      if (prior.course_number,prior.score,prior.total) is distinct from (p_course,p_score,p_total) then
        raise exception 'Quiz receipt does not match';
      end if;
      return prior.for_mission;
    end if;
  end if;
  insert into public.learner_readings as r(user_id,course_number) values(p_user,p_course)
    on conflict (user_id,course_number) do update set reached_at=excluded.reached_at
    where (r.reached_at at time zone 'Europe/Paris')::date < (excluded.reached_at at time zone 'Europe/Paris')::date
      or exists (select 1 from public.class_members m where m.user_id=p_user and m.joined_at>r.reached_at and m.joined_at<=excluded.reached_at);
  if not eligible then return false; end if;

  -- Same encoding as lib/courses/mission-telemetry.ts, including placement.
  if progress.best_score >= 9000000 then
    denominator := ((progress.best_score - 9000000) % 1000000) / 1000;
    best := progress.best_score % 1000;
  end if;
  if p_attempt is not null and (denominator=0 or p_score*denominator > best*p_total
      or (p_score*denominator = best*p_total and p_score>best)) then
    best := p_score;
    denominator := p_total;
  end if;
  encoded := 10000000 + denominator*1000 + best;
  if (progress.best_score=8000000 or progress.best_score>=19000000) and (denominator=0 or best*5<denominator*4) then
    encoded := encoded + 10000000;
  end if;
  if progress.best_score is distinct from encoded then
    update public.user_course_progress set best_score=encoded, updated_at=now(),
      completed_at=case when progress.status='completed' and (progress.best_score=8000000 or progress.best_score>=19000000)
        and denominator>0 and best*5>=denominator*4 then now() else progress.completed_at end
      where id=progress.id;
  end if;
  return true;
end;
$$;
