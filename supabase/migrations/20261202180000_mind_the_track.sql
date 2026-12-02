insert into public.games (slug,name,description,difficulty)
values ('mind-the-track','Mind the Track!','Aiguille les trains en grammaire, vocabulaire et compréhension orale.','medium')
on conflict (slug) do update set name=excluded.name,description=excluded.description,difficulty=excluded.difficulty;

alter table public.game_scores add column if not exists track_mode text check (
  track_mode is null or (track_mode in ('grammar','vocab','audio') and cefr_level is not null and
    word_run_mode is null and brewmaster_mode is null and soundcaster_power is null)
);
create index if not exists game_scores_track_board_idx on public.game_scores (game_id, track_mode, cefr_level, score desc, id)
  where track_mode is not null and record_eligible;

create or replace function public.public_game_slug(p_slug text) returns boolean
language sql immutable set search_path='' as $$
  select p_slug in ('enigma-scroll','space-lex','speed-verb-challenge','wordfall','flash-translation',
                    'grammar-rush','flashback','spell-strike','echo-signal','inkbound-arena','word-run','brewmaster','soundcaster','mind-the-track');
$$;
revoke all on function public.public_game_slug(text) from public, anon, authenticated;
grant execute on function public.public_game_slug(text) to service_role;

create or replace function public.finish_game_score(
  p_user_id uuid, p_session_id uuid, p_slug text, p_score integer, p_max_score integer,
  p_duration integer, p_difficulty text, p_record_eligible boolean, p_reward_options jsonb,
  p_full_plays integer, p_xp_level integer, p_context jsonb
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_session public.game_sessions%rowtype;
  v_game uuid;
  v_profile public.profiles%rowtype;
  v_now timestamptz := clock_timestamp();
  v_previous integer; v_global integer; v_plays integer;
  v_personal_record boolean; v_global_record boolean;
  v_lower boolean := p_slug = 'flash-translation';
  v_by_difficulty boolean := p_slug in ('enigma-scroll','wordfall','speed-verb-challenge','echo-signal','spell-strike','inkbound-arena');
  v_word_run_level smallint; v_word_run_mode text;
  v_brewmaster_level smallint; v_brewmaster_mode text;
  v_soundcaster_power text;
  v_track_mode text; v_track_level smallint;
  v_reward jsonb; v_request jsonb; v_receipt jsonb;
  v_xp integer; v_gold integer; v_level integer;
begin
  if p_user_id is null or p_session_id is null or p_duration is null or p_duration < 0
      or p_slug is null or p_record_eligible is null or p_difficulty is null
      or p_score is null or p_score < 0 or p_difficulty not in ('easy','medium','hard')
      or coalesce(p_xp_level,0) <= 0 or coalesce(p_full_plays,0) <= 0 then raise exception 'Invalid game result'; end if;
  select * into v_session from public.game_sessions where id = p_session_id for update;
  if not found or v_session.user_id <> p_user_id or v_session.game_slug <> p_slug then
    return jsonb_build_object('error','unknown');
  end if;
  v_request := jsonb_build_array(p_score, p_max_score, p_duration, p_difficulty, p_record_eligible, p_context);
  if v_session.used_at is not null then
    if v_session.score_request = v_request and v_session.score_receipt is not null then
      return v_session.score_receipt || '{"replayed":true}'::jsonb;
    end if;
    return jsonb_build_object('error','used');
  end if;
  if v_now - v_session.started_at > interval '2 hours' then return jsonb_build_object('error','expired'); end if;
  if extract(epoch from (v_now - v_session.started_at)) * 1000 + 3000 < p_duration then
    return jsonb_build_object('error','too_fast');
  end if;

  if p_slug = 'word-run' then
    if jsonb_typeof(p_context->'wordRunLevel') is distinct from 'number'
        or coalesce(p_context->>'wordRunLevel','') !~ '^[1-7]$'
        or coalesce(p_context->>'wordRunMode','') not in ('adventure','letters','words','riddles') then
      raise exception 'Invalid Word Run category' using errcode = '22023';
    end if;
    v_word_run_level := (p_context->>'wordRunLevel')::smallint;
    v_word_run_mode := p_context->>'wordRunMode';
    if p_difficulty <> (case when v_word_run_level <= 2 then 'easy' when v_word_run_level <= 5 then 'medium' else 'hard' end) then
      raise exception 'Invalid Word Run difficulty' using errcode = '22023';
    end if;
  elsif p_slug = 'brewmaster' then
    if jsonb_typeof(p_context->'brewmasterLevel') is distinct from 'number'
        or coalesce(p_context->>'brewmasterLevel','') !~ '^(1|2|4|6)$'
        or coalesce(p_context->>'brewmasterMode','') not in ('cafe','lab') then
      raise exception 'Invalid Brewmaster category' using errcode = '22023';
    end if;
    v_brewmaster_level := (p_context->>'brewmasterLevel')::smallint;
    v_brewmaster_mode := p_context->>'brewmasterMode';
    if p_difficulty <> (case v_brewmaster_level when 1 then 'easy' when 6 then 'hard' else 'medium' end) then
      raise exception 'Invalid Brewmaster difficulty' using errcode = '22023';
    end if;
  elsif p_slug = 'mind-the-track' then
    if jsonb_typeof(p_context->'trackLevel') is distinct from 'number'
        or coalesce(p_context->>'trackLevel','') !~ '^[1-7]$'
        or coalesce(p_context->>'trackMode','') not in ('grammar','vocab','audio') then
      raise exception 'Invalid Mind the Track category' using errcode = '22023';
    end if;
    v_track_level := (p_context->>'trackLevel')::smallint;
    v_track_mode := p_context->>'trackMode';
    if p_difficulty <> (case when v_track_level <= 2 then 'easy' when v_track_level <= 5 then 'medium' else 'hard' end) then
      raise exception 'Invalid Mind the Track difficulty' using errcode = '22023';
    end if;
  elsif p_slug = 'soundcaster' then
    v_soundcaster_power := p_context->>'soundcasterPower';
    if coalesce(v_soundcaster_power,'') not in ('ed-beatbox','stress-tap','silent-snipe','minimal-pairs')
        or p_difficulty <> 'medium' then
      raise exception 'Invalid Soundcaster category' using errcode = '22023';
    end if;
  end if;

  -- Serialize record awards for two simultaneous finishes of the same game.
  select id into v_game from public.games where slug = p_slug for update;
  if not found and p_slug = 'flashback' then
    select id into v_game from public.games where slug = 'echo-lex' for update;
  end if;
  if v_game is null then raise exception 'Game not found'; end if;
  select * into strict v_profile from public.profiles where id = p_user_id for update;

  if v_lower then
    select score into v_global from public.game_scores where game_id = v_game order by score limit 1;
    select score into v_previous from public.game_scores where game_id = v_game and user_id = p_user_id order by score limit 1;
  elsif p_slug = 'word-run' then
    select score into v_global from public.game_scores
      where game_id=v_game and cefr_level=v_word_run_level and word_run_mode=v_word_run_mode and record_eligible
      order by score desc limit 1;
    select score into v_previous from public.game_scores
      where game_id=v_game and user_id=p_user_id and cefr_level=v_word_run_level and word_run_mode=v_word_run_mode and record_eligible
      order by score desc limit 1;
  elsif p_slug = 'brewmaster' then
    select score into v_global from public.game_scores
      where game_id=v_game and cefr_level=v_brewmaster_level and brewmaster_mode=v_brewmaster_mode and record_eligible
      order by score desc limit 1;
    select score into v_previous from public.game_scores
      where game_id=v_game and user_id=p_user_id and cefr_level=v_brewmaster_level and brewmaster_mode=v_brewmaster_mode and record_eligible
      order by score desc limit 1;
  elsif p_slug = 'mind-the-track' then
    select score into v_global from public.game_scores
      where game_id=v_game and cefr_level=v_track_level and track_mode=v_track_mode and record_eligible
      order by score desc limit 1;
    select score into v_previous from public.game_scores
      where game_id=v_game and user_id=p_user_id and cefr_level=v_track_level and track_mode=v_track_mode and record_eligible
      order by score desc limit 1;
  elsif p_slug = 'soundcaster' then
    select score into v_global from public.game_scores
      where game_id=v_game and soundcaster_power=v_soundcaster_power and record_eligible
      order by score desc limit 1;
    select score into v_previous from public.game_scores
      where game_id=v_game and user_id=p_user_id and soundcaster_power=v_soundcaster_power and record_eligible
      order by score desc limit 1;
  elsif v_by_difficulty then
    select score into v_global from public.game_scores where game_id = v_game and difficulty = p_difficulty order by score desc limit 1;
    select score into v_previous from public.game_scores where game_id = v_game and difficulty = p_difficulty and user_id = p_user_id order by score desc limit 1;
  else
    select score into v_global from public.game_scores where game_id = v_game order by score desc limit 1;
    select score into v_previous from public.game_scores where game_id = v_game and user_id = p_user_id order by score desc limit 1;
  end if;
  v_personal_record := p_record_eligible and (v_previous is null or case when v_lower then p_score < v_previous else p_score > v_previous end);
  v_global_record := p_record_eligible and (v_global is null or case when v_lower then p_score < v_global else p_score > v_global end);
  select count(*) into v_plays from public.game_scores where user_id = p_user_id and game_id = v_game
    and created_at >= (date_trunc('day', v_now at time zone 'Europe/Paris') at time zone 'Europe/Paris');
  v_reward := p_reward_options -> (case when v_plays >= p_full_plays then 'reduced' else 'full' end)
    -> (case when v_global_record then 'global' when v_personal_record then 'personal' else 'standard' end);
  if (v_reward->>'xpEarned')::integer is null or (v_reward->>'goldEarned')::integer is null
    or (v_reward->>'xpEarned')::integer < 0 or (v_reward->>'goldEarned')::integer < 0 then
    raise exception 'Invalid game reward';
  end if;
  v_xp := coalesce(v_profile.xp,0) + (v_reward->>'xpEarned')::integer;
  v_gold := coalesce(v_profile.gold,0) + (v_reward->>'goldEarned')::integer;
  v_level := 1 + greatest(v_xp,0) / p_xp_level;
  insert into public.game_scores (user_id,game_id,score,max_score,duration_ms,difficulty,cefr_level,word_run_mode,brewmaster_mode,soundcaster_power,track_mode,record_eligible)
    values (p_user_id,v_game,p_score,p_max_score,p_duration,p_difficulty,coalesce(v_word_run_level,v_brewmaster_level,v_track_level),v_word_run_mode,v_brewmaster_mode,v_soundcaster_power,v_track_mode,p_record_eligible);
  update public.profiles set xp = v_xp, gold = v_gold, level = v_level, updated_at = v_now where id = p_user_id;
  v_receipt := jsonb_build_object('rewards',v_reward, 'playsToday',v_plays,
    'previousBest', v_previous, 'isNewPersonalBest', v_personal_record, 'isNewGlobalBest', v_global_record,
    'level',v_level, 'previousLevel',coalesce(v_profile.level,1), 'savedAt',v_now,'replayed',false);
  if p_slug = 'inkbound-arena' then
    select v_receipt || jsonb_build_object(
      'bestBosses', max(s.max_score),
      'fastestWinMs', min(s.duration_ms) filter(where s.max_score = (p_context->>'arenaActs')::integer)
    ) into v_receipt from public.game_scores s
      where s.game_id=v_game and s.user_id=p_user_id and s.difficulty=p_difficulty;
  end if;
  update public.game_sessions set used_at = v_now, score_request = v_request, score_receipt = v_receipt where id = p_session_id;
  return v_receipt;
end;
$$;
revoke all on function public.finish_game_score(uuid,uuid,text,integer,integer,integer,text,boolean,jsonb,integer,integer,jsonb) from public, anon, authenticated;
grant execute on function public.finish_game_score(uuid,uuid,text,integer,integer,integer,text,boolean,jsonb,integer,integer,jsonb) to service_role;
