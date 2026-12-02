// Uses an isolated, in-memory PostgreSQL database. No project credentials or network.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const ts = require("typescript");
const { PGlite } = require("@electric-sql/pglite");
const root = path.resolve(__dirname, "../..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const db = new PGlite();
const userId = randomUUID();
const guestId = randomUUID();
const otherId = randomUUID();
const query = async (sql, params = []) => (await db.query(sql, params)).rows;
const first = async (sql, params) => (await query(sql, params))[0];
const profile = (id) => first("select xp,gold,level from profiles where id=$1", [id]);
const countScores = async () => (await first("select count(*)::int n from game_scores")).n;
let signedInId = userId;
let allowCookies = true;
let importFails = false;
const jar = new Map();
const cookieJar = {
  getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
  has: (name) => jar.has(name),
  set: (name, value, options) => { assert.ok(options.httpOnly); if (allowCookies) jar.set(name, value); },
  delete: (name) => jar.delete(name),
};
const admin = {
  async rpc(name, args) {
    if (name === "apply_verified_placement") {
      if (importFails) return { error: { code: "TEST" } };
      const row = await first("select apply_verified_placement($1,$2,$3::jsonb) chapter", [args.p_user_id,args.p_chapter,JSON.stringify(args.p_results)]);
      return { data:row.chapter,error:null };
    }
    if (name === "import_guest_quiz_results") {
      if (importFails) return { error: { code: "TEST" } };
      await db.query("select import_guest_quiz_results($1,$2::jsonb)", [args.p_user_id, JSON.stringify(args.p_results)]);
      return { error: null };
    }
    assert.equal(name, args.p_slug === "hero-surge" ? "finish_hero_surge_score" : "finish_game_score");
    const { p_user_id, p_session_id, p_slug, p_score, p_max_score, p_duration, p_difficulty, p_record_eligible,
      p_reward_options, p_full_plays, p_xp_level, p_context } = args;
    const row = await first(`select ${name}($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb) receipt`,
      [p_user_id, p_session_id, p_slug, p_score, p_max_score, p_duration, p_difficulty, p_record_eligible,
        JSON.stringify(p_reward_options), p_full_plays, p_xp_level, JSON.stringify(p_context)]);
    return { data: row.receipt, error: null };
  },
};
const overrides = {
  "server-only": {},
  "next/cache": { revalidatePath: () => {} },
  "next/headers": { cookies: async () => cookieJar },
  "next/navigation": {},
  "@/lib/supabase/server": { createSupabaseServerClient: async () => ({ auth: { getUser: async () => ({
    data: { user: signedInId ? { id: signedInId } : null },
  }) } }) },
  "@/lib/supabase/admin": { createSupabaseAdminClient: () => admin },
  "@/lib/profile/badges-server": { syncBadgesSafely: async () => [] },
  "@/lib/courses/mission-auto-complete": { autoCompleteCourseMissionForGame: async () => null },
  "@/lib/courses/mission-state": {},
  "@/lib/courses/practice-server": { recordGrammarRushPractice: async () => null },
  "@/lib/courses/progress": { getUserCourseRoadmap: async () => ({ entries: [] }) },
  "@/lib/profile/daily-challenge": { checkAndGrantDailyBonus: async () => ({ newLevel: null }) },
};
const loaded = new Map();
function load(file) {
  const absolute = path.resolve(root, file);
  if (loaded.has(absolute)) return loaded.get(absolute).exports;
  const mod = { exports: {} };
  loaded.set(absolute, mod);
  function localRequire(request) {
    if (Object.hasOwn(overrides, request)) return overrides[request];
    if (!request.startsWith("@/") && !request.startsWith(".")) return require(request);
    const base = request.startsWith("@/") ? path.join(root, request.slice(2)) : path.resolve(path.dirname(absolute), request);
    const target = [base, base + ".ts", path.join(base, "index.ts")].find((p) => fs.statSync(p, { throwIfNoEntry: false })?.isFile());
    assert.ok(target, "Missing test module " + request);
    const key = "@/" + path.relative(root, target).replaceAll("\\", "/").replace(/\.ts$/, "");
    if (Object.hasOwn(overrides, key)) return overrides[key];
    return target.endsWith(".json") ? require(target) : load(target);
  }
  const code = ts.transpileModule(fs.readFileSync(absolute, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  new Function("require", "module", "exports", code)(localRequire, mod, mod.exports);
  return mod.exports;
}

async function setup() {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create table profiles(id uuid primary key, username text, role text default 'student', placement_chapter integer, placement_at timestamptz, xp integer default 0,
      gold integer default 0, level integer default 1, updated_at timestamptz default now(), created_at timestamptz default now());
    create table games(id uuid primary key default gen_random_uuid(), slug text unique, name text, description text, difficulty text);
    create table game_scores(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users,
      game_id uuid references games, score integer not null, max_score integer, duration_ms integer, difficulty text,
      created_at timestamptz default now());
    create table courses(id uuid primary key default gen_random_uuid(), course_number integer unique, reward_xp integer, reward_gold integer);
    create table user_course_progress(id uuid primary key default gen_random_uuid(), course_id uuid references courses,
      user_id uuid references auth.users, status text, best_score integer default 0,
      completed_at timestamptz, updated_at timestamptz default now(),unique(user_id,course_id));
    create table site_visits(visit_date date,visitor_hash text);
  `);
  const migration = read("supabase/migrations/20261118195018_reliable_game_scores_and_guest_progress.sql");
  await db.exec(read("supabase/migrations/2026-10-16_20_game_sessions.sql"));
  await db.exec(read("supabase/migrations/2026-10-13_02_atomic_course_rewards.sql"));
  await db.exec(migration);
  await db.exec(migration); // A resumed deployment is safe.
  const arenaMigration = read("supabase/migrations/20261129195359_inkbound_arena.sql");
  await db.exec(arenaMigration);
  await db.exec(arenaMigration);
  assert.equal((await first("select public_game_slug('inkbound-arena') as visible")).visible,true);
  const wordRunMigration = read("supabase/migrations/20261130101037_word_run.sql");
  await db.exec(wordRunMigration);
  await db.exec(wordRunMigration);
  assert.equal((await first("select public_game_slug('word-run') as visible")).visible, true);
  const brewmasterMigration = read("supabase/migrations/20261201112000_brewmaster.sql");
  await db.exec(brewmasterMigration);
  await db.exec(brewmasterMigration);
  assert.equal((await first("select public_game_slug('brewmaster') as visible")).visible, true);
  const soundcasterMigration = read("supabase/migrations/20261202160000_soundcaster.sql");
  await db.exec(soundcasterMigration);
  await db.exec(soundcasterMigration);
  assert.equal((await first("select public_game_slug('soundcaster') as visible")).visible, true);
  const trackMigration = read("supabase/migrations/20261202180000_mind_the_track.sql");
  await db.exec(trackMigration);
  await db.exec(trackMigration);
  const surgeMigration = read("supabase/migrations/20261202200000_hero_surge.sql");
  await db.exec(surgeMigration);
  await db.exec(surgeMigration);
  assert.equal((await first("select public_game_slug('hero-surge') as visible")).visible, true);
  assert.equal((await first("select public_game_slug('mind-the-track') as visible")).visible, true);
  await db.exec(read("supabase/migrations/20261119185629_retain_verified_placement.sql"));
  await db.exec("grant select,insert,update,delete on all tables in schema public to service_role");
  for (const row of await query("select oid from pg_proc where proname in ('finish_game_score','public_game_slug','import_guest_quiz_results','admin_dashboard_summary','apply_verified_placement')")) {
    const acl = await first("select has_function_privilege('anon',$1::oid,'execute') a, has_function_privilege('authenticated',$1::oid,'execute') u, has_function_privilege('service_role',$1::oid,'execute') s", [row.oid]);
    assert.deepEqual(acl, { a: false, u: false, s: true });
  }
  for (const id of [userId, guestId, otherId]) {
    await db.query("insert into auth.users values($1)", [id]);
    await db.query("insert into profiles(id) values($1)", [id]);
  }
  await db.query("update profiles set xp=190 where id=$1", [userId]);
  await db.exec("insert into courses(course_number,reward_xp,reward_gold) select i,80,6 from generate_series(1,50) i");
  await db.query("insert into user_course_progress(course_id,user_id,status) select id,$1,case when course_number=1 then 'unlocked' else 'locked' end from courses", [guestId]);
  for (const slug of load("lib/games/game-session-rules.ts").GAME_SESSION_SLUGS) {
    await db.query("insert into games(slug) values($1) on conflict(slug) do nothing", [slug === "flashback" ? "echo-lex" : slug]);
  }
  await db.exec("set role service_role");
}
async function start(slug, id = userId, ageSeconds = 75) {
  return (await first("insert into game_sessions(user_id,game_slug,started_at) values($1,$2,clock_timestamp()-$3::int*interval '1 second') returning id", [id, slug, ageSeconds])).id;
}
const scenarios = [
  ["wordfall", "submitWordfallScore", { mode: "exact", score: 29, wordsCompleted: 2 }],
  ["enigma-scroll", "submitEnigmaScrollScore", { wordLength: 5, totalScore: 40, wordsFound: 1 }],
  ["space-lex", "submitLexiconBlasterScore", { score: 20, wave: 1, maxCombo: 2, wordsMastered: 2, wordsMissed: 0 }],
  ["flashback", "submitEchoLexScore", { score: 3 }],
  ["flash-translation", "submitFlashTranslationScore", { totalTimeMs: 30_000, averageReactionTimeMs: 3000, wrongAnswers: 0, roundsCompleted: 10, durationMs: 40_000 }],
  ["speed-verb-challenge", "submitSpeedVerbScore", { difficulty: 1, score: 4, correctCount: 2, totalRounds: 2 }],
  ["grammar-rush", "submitGrammarRushScore", { score: 31, correct: 2, attempts: 2, durationMs: 60_000 }],
  ["spell-strike", "submitSpellStrikeScore", { difficulty: 1, score: 100, correctCount: 1, totalRounds: 10 }],
  ["echo-signal", "submitEchoSignalScore", { difficulty: 1, score: 100, correctCount: 1, totalQuestions: 8 }],
];
async function scoreTests() {
  let total = 0;
  for (const [slug, action, values] of scenarios) {
    const submit = load("app/play/" + slug + "/actions.ts")[action];
    const params = { durationMs: 30_000, ...values, sessionId: await start(slug) };
    const before = await profile(userId);
    const [firstResult, retry] = await Promise.all([submit(params), submit(params)]);
    assert.ok(firstResult.success, slug + " " + firstResult.error);
    assert.ok(retry.success, slug + " retry " + retry.error);
    assert.deepEqual(firstResult.rewards, retry.rewards);
    const after = await profile(userId);
    assert.equal(after.xp - before.xp, firstResult.rewards.xpEarned, slug);
    assert.equal(after.gold - before.gold, firstResult.rewards.goldEarned, slug);
    assert.equal(after.level, 1 + Math.floor(after.xp / 200));
    assert.equal(await countScores(), ++total, slug + " score must be recorded once");
  }
  const submit = load("app/play/flashback/actions.ts").submitEchoLexScore;
  const valid = { score: 4, durationMs: 30_000, sessionId: await start("flashback") };
  const rejected = [
    { ...valid, sessionId: null }, { ...valid, sessionId: randomUUID() },
    { ...valid, sessionId: await start("wordfall") }, { ...valid, sessionId: await start("flashback", otherId) },
    { ...valid, sessionId: await start("flashback", userId, 7201) }, { ...valid, sessionId: await start("flashback", userId, 1) },
    { ...valid, score: 900 },
  ];
  for (const invalid of rejected) assert.equal((await submit(invalid)).success, false);
  assert.equal(await countScores(), total);
  const before = await profile(userId);
  await db.exec(`reset role;
    create function fail_balance() returns trigger language plpgsql as $$ begin raise exception 'test write failure'; end; $$;
    create trigger fail_balance before update on profiles for each row execute function fail_balance();
    set role service_role;`);
  assert.equal((await submit(valid)).retryable, true);
  assert.equal(await countScores(), total);
  assert.deepEqual(await profile(userId), before);
  assert.equal((await first("select used_at from game_sessions where id=$1", [valid.sessionId])).used_at, null);
  await db.exec("reset role; drop trigger fail_balance on profiles; set role service_role");
  assert.ok((await submit(valid)).success);
  assert.equal((await submit({ ...valid, score: 5 })).success, false);
  assert.equal(await countScores(), ++total);
  // An old session without a receipt cannot be used again after the migration.
  const oldSession = await start("flashback");
  await db.query("update game_sessions set used_at=now() where id=$1", [oldSession]);
  assert.equal((await submit({ ...valid, sessionId: oldSession })).success, false);
  const zero = await submit({ score: 0, durationMs: 30_000, sessionId: await start("flashback") });
  assert.equal(zero.rewards.xpEarned, 0);
  assert.equal(zero.isNewPersonalBest, false);
  const limit = load("lib/profile/economy.ts").FULL_REWARD_PLAYS_PER_DAY;
  let last;
  for (let i = 0; i <= limit; i++) last = await submit({ ...valid, sessionId: await start("flashback") });
  assert.equal(last.rewards.reduced, true);
  const flash = load("app/play/flash-translation/actions.ts").submitFlashTranslationScore;
  const faster = await flash({ ...scenarios[4][2], totalTimeMs: 25_000, averageReactionTimeMs: 2500, sessionId: await start("flash-translation") });
  assert.equal(faster.isNewGlobalBest, true, "the shortest Flash Translation time wins");
  const allWrong = await flash({ ...scenarios[4][2], totalTimeMs: 80_000, wrongAnswers: 10, sessionId: await start("flash-translation") });
  assert.equal(allWrong.rewards.xpEarned, 0);
  assert.equal(allWrong.isNewPersonalBest, false, "a completely incorrect translation game cannot set a record");
  const wordfall = load("app/play/wordfall/actions.ts").submitWordfallScore;
  const otherMode = await wordfall({ mode: "free", score: 10, wordsCompleted: 1, durationMs: 30_000, sessionId: await start("wordfall") });
  assert.equal(otherMode.isNewGlobalBest, true, "Wordfall records use separate difficulties");
}

async function arenaTests() {
  const { createRun, availableHints, nextBoss, redraw, submitWord } = await import("../../public/inkbound-arena/battle.mjs");
  const { arenaSessionRng } = await import("../../public/inkbound-arena/session-rng.mjs");
  overrides["@/lib/games/inkbound-arena-replay.mjs"] = await import("../../lib/games/inkbound-arena-replay.mjs");
  const submit = load("app/play/inkbound-arena/actions.ts").submitInkboundArenaScore;
  const slug = "inkbound-arena";
  const initial = { recentBossIds:["fox","dragon"], recentRackKeys:["AABCENST"], recentSuggestions:["ANT","EAR"] };
  async function play(difficulty, stopAfterWords = Infinity) {
    const sessionId = await start(slug);
    const game = createRun({ difficulty, rng:arenaSessionRng(sessionId), ...initial });
    const moves = [];
    while (game.status === "playing") {
      const word = moves.length < stopAfterWords ? availableHints(game).find(word => word.length >= game.boss.goalLength) : null;
      moves.push({word,penalty:0});
      if (word === null) redraw(game);
      else assert.equal(submitWord(game,word).kind,"hit");
      if (game.status === "boss-cleared") nextBoss(game);
    }
    return { payload:{sessionId,difficulty,initial,ms:45_000,score:game.score,moves}, game };
  }
  const before = await profile(userId);
  let xp = 0, gold = 0;
  for (const [difficulty,active,expectedXp,expectedGold] of [
    ["beginner",Infinity,23,2], ["intermediate",Infinity,29,3], ["advanced",Infinity,39,3],
    ["beginner",0,0,0], ["beginner",1,null,0], ["advanced",Infinity,10,0],
  ]) {
    const { payload,game } = await play(difficulty,active);
    assert.equal(game.status, active === Infinity ? "won" : "lost");
    assert.equal((await submit({...payload,score:payload.score+1})).success,false);
    if (game.usedWords.size) assert.equal((await submit({...payload,ms:0})).success,false);
    assert.equal((await submit({...payload,moves:payload.moves.slice(0,-1)})).success,false);
    assert.equal((await submit({...payload,moves:[...payload.moves,{word:null,penalty:0}]})).success,false);
    const [result,repeat] = await Promise.all([submit(payload), submit(payload)]);
    assert.ok(result.success && repeat.success,difficulty + " " + (result.error ?? repeat.error));
    assert.deepEqual(repeat.rewards,result.rewards);
    assert.equal(result.bestBosses,game.bosses.length);
    assert.equal(result.fastestWinMs,45_000);
    assert.equal(result.rewards.goldEarned,expectedGold);
    if (expectedXp === null) assert.ok(result.rewards.xpEarned>0 && result.rewards.xpEarned<23);
    else assert.equal(result.rewards.xpEarned,expectedXp);
    if (result.rewards.playsUsedToday <= 3) assert.ok(result.isNewPersonalBest && result.isNewGlobalBest);
    assert.equal(result.rewards.reduced,result.rewards.playsUsedToday === 6);
    xp+=result.rewards.xpEarned; gold+=result.rewards.goldEarned;
  }
  const after = await profile(userId);
  assert.deepEqual([after.xp-before.xp,after.gold-before.gold],[xp,gold]);
  const scores = await query("select s.difficulty,s.score,s.max_score from game_scores s join games g on g.id=s.game_id where g.slug=$1 order by s.created_at",[slug]);
  assert.deepEqual(scores.map(r=>[r.difficulty,r.max_score]),[["easy",5],["medium",6],["hard",7],["easy",0],["easy",0],["hard",7]]);
}

async function brewmasterRosterTests() {
  overrides["@/prototypes/brewmaster/characters.mjs"] = await import("../../prototypes/brewmaster/characters.mjs");
  overrides["@/prototypes/brewmaster/replay.mjs"] = await import("../../prototypes/brewmaster/replay.mjs");
  overrides["@/lib/games/word-run-score-roster"] = {
    loadWordRunRoster: async () => [
      { id: "maya", playable: true },
      { id: "sam", playable: true },
      { id: "basile", playable: false },
      { id: "iona", playable: true },
      { id: "unknown", playable: true },
    ],
  };
  signedInId = userId;
  overrides["@/lib/supabase/server"].createSupabaseServerClient = async () => ({
    auth: { getUser: async () => ({ data: { user: { id: userId } }, error: null }) },
  });
  const { loadBrewmasterHeroIds } = load("lib/games/brewmaster-roster.ts");
  assert.deepEqual(await loadBrewmasterHeroIds(userId), ["maya", "sam", "iona"]);
  const { startGameSession } = load("lib/games/game-session-server.ts");
  const denied = await startGameSession("brewmaster", userId, "basile");
  assert.equal(denied.ok, false);
  assert.match(denied.error, /collection/);

  const { submitBrewmasterScore } = load("app/play/brewmaster/actions.ts");
  const sessionId = await start("brewmaster");
  const run = { sessionId, mode: "cafe", cefr: "A1", score: 0, ms: 0, ticks: 0, events: [] };
  const unowned = await submitBrewmasterScore({ ...run, heroId: "basile" });
  assert.equal(unowned.success, false);
  assert.equal(unowned.retryable, false);
  assert.match(unowned.error, /collection/);
  assert.equal((await first("select used_at from game_sessions where id=$1", [sessionId])).used_at, null);
  const owned = await submitBrewmasterScore({ ...run, heroId: "iona" });
  assert.ok(owned.success);
  assert.equal(owned.recordEligible, false);
}

async function brewmasterBoardTests() {
  const { saveGameScore } = load("lib/games/score-settlement.ts");
  const { BREWMASTER_LEVEL_BUCKETS, BREWMASTER_MODES, getModeLeaderboard } = load("lib/games/leaderboard-config.ts");
  const { computeGameRewards } = load("lib/profile/economy.ts");
  const base = { userId, slug: "brewmaster", maxScore: null, durationMs: 16_000,
    performance: 0.4, recordEligible: true };
  let plays = 0;
  for (const mode of Object.keys(BREWMASTER_MODES)) {
    for (const { key } of BREWMASTER_LEVEL_BUCKETS) {
      const { bucket } = getModeLeaderboard("brewmaster", key, mode);
      const run = { ...base, sessionId: await start("brewmaster"), score: 200 - plays,
        difficulty: key === "a1" ? "easy" : key === "b2" ? "hard" : "medium",
        brewmasterLevel: bucket.cefrLevel, brewmasterMode: mode };
      const saved = await saveGameScore(run);
      const retried = await saveGameScore(run);
      assert.ok(saved.ok && retried.ok && retried.receipt.replayed);
      assert.equal(saved.receipt.previousBest, null);
      assert.ok(saved.receipt.isNewPersonalBest && saved.receipt.isNewGlobalBest);
      assert.equal(saved.receipt.playsToday, plays);
      assert.deepEqual(saved.receipt.rewards, computeGameRewards({
        difficulty: run.difficulty, performance: base.performance, playsToday: plays,
        isNewPersonalBest: false, isNewGlobalBest: false,
      }));
      plays++;
    }
  }
  const boards = await query(`select cefr_level,brewmaster_mode,word_run_mode,score from game_scores s
    join games g on g.id=s.game_id where g.slug='brewmaster' and s.user_id=$1`, [userId]);
  assert.equal(new Set(boards.map(row => row.cefr_level + "/" + row.brewmaster_mode)).size, 8);
  assert.equal(boards.length, 8);
  assert.ok(boards.every(row => row.word_run_mode === null));
  const attempt = { ...base, brewmasterLevel: 1, brewmasterMode: "cafe", difficulty: "easy", score: 205,
    userId: otherId, sessionId: await start("brewmaster", otherId) };
  assert.equal((await saveGameScore({ ...attempt, brewmasterLevel: 3 })).ok, false);
  const unranked = await saveGameScore({ ...attempt, recordEligible: false, performance: 0 });
  assert.ok(unranked.ok && !unranked.receipt.isNewGlobalBest);
  const firstRank = await saveGameScore({ ...attempt, score: 201, sessionId: await start("brewmaster", otherId) });
  assert.ok(firstRank.ok && firstRank.receipt.isNewGlobalBest);
  assert.equal(firstRank.receipt.previousBest, null);
}

async function trackBoardTests() {
  const { saveGameScore } = load("lib/games/score-settlement.ts");
  const { getModeLeaderboard, WORD_RUN_LEVEL_BUCKETS } = load("lib/games/leaderboard-config.ts");
  const { gamePerformance, computeGameRewards } = load("lib/profile/economy.ts");
  let plays = 0;
  for (const mode of ["grammar","vocab","audio"]) for (const level of WORD_RUN_LEVEL_BUCKETS) {
    const { bucket } = getModeLeaderboard("mind-the-track", level.key, mode);
    const difficulty = level.cefrLevel <= 2 ? "easy" : level.cefrLevel <= 5 ? "medium" : "hard";
    const run = { slug:"mind-the-track", userId, sessionId:await start("mind-the-track"), trackLevel:bucket.cefrLevel,
      trackMode:bucket.trackMode, score:200, maxScore:null, difficulty, durationMs:16000,
      recordEligible:true, performance:gamePerformance.mindTheTrack(10) };
    const [saved,retried] = await Promise.all([saveGameScore(run),saveGameScore(run)]);
    assert.ok(saved.ok && retried.ok);
    assert.notEqual(saved.receipt.replayed,retried.receipt.replayed);
    assert.equal(saved.receipt.previousBest,null);
    assert.equal(saved.receipt.playsToday,plays);
    assert.deepEqual(saved.receipt.rewards,computeGameRewards({difficulty,performance:1,playsToday:plays,
      isNewPersonalBest:false,isNewGlobalBest:false}));
    plays++;
  }
  const scores=await query("select distinct cefr_level,track_mode from game_scores join games on games.id=game_id where slug='mind-the-track'");
  assert.equal(scores.length,21);
  for (const level of [1,2,3,4,6]) {
    const run = { slug: "hero-surge", userId, sessionId: await start("hero-surge"), surgeLevel: level,
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard", score: 170, maxScore: null,
      durationMs: 18000, recordEligible: true, performance: gamePerformance.heroSurge(14) };
    const [saved, retried] = await Promise.all([saveGameScore(run), saveGameScore(run)]);
    assert.ok(saved.ok && retried.ok && saved.receipt.rewards.goldEarned > 0);
    assert.ok(saved.receipt.isNewPersonalBest && retried.receipt.isNewPersonalBest);
    assert.notEqual(saved.receipt.replayed, retried.receipt.replayed);
  }
  const surgeScores = await query("select cefr_level,score from game_scores join games on games.id=game_id where slug='hero-surge' order by cefr_level");
  assert.deepEqual(surgeScores.map(row => row.cefr_level), [1,2,3,4,6]);
}

async function soundcasterBoardTests() {
  const { TRACKS } = await import("../../prototypes/beat-and-speak/phonology-bank.mjs");
  const { computeGameRewards, gamePerformance, FULL_REWARD_PLAYS_PER_DAY, XP_PER_LEVEL } = load("lib/profile/economy.ts");
  const powers = TRACKS.map(track => track.id);

  function reward(performance, playsToday) {
    return computeGameRewards({ performance, difficulty: "medium", playsToday,
      isNewPersonalBest: false, isNewGlobalBest: false });
  }
  async function finish({ owner = userId, sessionId, power, score, correct = 30, eligible = true, difficulty = "medium" }) {
    const performance = gamePerformance.soundcaster(correct);
    const full = reward(performance, 0), reduced = reward(performance, FULL_REWARD_PLAYS_PER_DAY);
    const { data } = await admin.rpc("finish_game_score", {
      p_user_id: owner, p_session_id: sessionId, p_slug: "soundcaster", p_score: score,
      p_max_score: correct, p_duration: 65_000, p_difficulty: difficulty, p_record_eligible: eligible,
      p_full_plays: FULL_REWARD_PLAYS_PER_DAY, p_xp_level: XP_PER_LEVEL,
      p_reward_options: { full: { standard: full, personal: full, global: full },
        reduced: { standard: reduced, personal: reduced, global: reduced } },
      p_context: { soundcasterPower: power, performance, focus: null },
    });
    return data;
  }

  const before = await profile(userId);
  const plays = [...powers, powers[0], powers[1]];
  const priorByPower = new Map();
  for (const [i, power] of plays.entries()) {
    const run = { sessionId: await start("soundcaster"), power, score: 500 - i * 10 };
    const [a, b] = await Promise.all([finish(run), finish(run)]);
    assert.notEqual(a.replayed, b.replayed);
    assert.deepEqual({ ...a, replayed: false }, { ...b, replayed: false });
    assert.equal(a.playsToday, i, "all four Soundcaster powers share one Paris-day quota");
    const previous = priorByPower.get(power) ?? null;
    assert.equal(a.previousBest, previous);
    assert.equal(a.isNewPersonalBest, previous === null);
    assert.equal(a.isNewGlobalBest, previous === null);
    assert.deepEqual([a.rewards.xpEarned, a.rewards.goldEarned], i < FULL_REWARD_PLAYS_PER_DAY ? [25, 3] : [6, 0]);
    priorByPower.set(power, Math.max(previous ?? 0, run.score));
    if (i === 0) {
      assert.equal((await finish({ ...run, power: powers[1] })).error, "used", "a receipt is bound to the chosen power");
    }
  }
  const after = await profile(userId);
  assert.deepEqual([after.xp - before.xp, after.gold - before.gold], [131, 15]);
  const rows = await query(`select soundcaster_power as power, count(*)::int as attempts, max(score) as best
    from public.game_scores s join public.games g on s.game_id=g.id
    where g.slug='soundcaster' and s.user_id=$1 and record_eligible group by soundcaster_power`, [userId]);
  assert.equal(rows.length, powers.length);
  for (const row of rows) {
    assert.equal(row.attempts, plays.filter(power => power === row.power).length);
    assert.equal(row.best, priorByPower.get(row.power));
  }

  const sessionId = await start("soundcaster", otherId);
  const attempt = { owner: otherId, sessionId, power: powers[0], score: 900 };
  for (const changes of [{ power: null }, { power: "unknown" }, { difficulty: "hard" }]) {
    await assert.rejects(finish({ ...attempt, ...changes }), /Invalid Soundcaster category/);
  }
  assert.equal((await first("select used_at from game_sessions where id=$1", [sessionId])).used_at, null);
  const noRank = await finish({ ...attempt, correct: 0, eligible: false });
  assert.deepEqual([noRank.rewards.xpEarned, noRank.rewards.goldEarned, noRank.isNewGlobalBest], [0, 0, false]);
  const ranked = await finish({ ...attempt, sessionId: await start("soundcaster", otherId), score: 700 });
  assert.equal(ranked.previousBest, null, "an ineligible run does not establish a personal best");
  assert.ok(ranked.isNewPersonalBest && ranked.isNewGlobalBest, "only eligible scores count for global records");
}

async function wordRunBoardTests() {
  const { saveGameScore } = load("lib/games/score-settlement.ts");
  const { WORD_RUN_LEVEL_BUCKETS, WORD_RUN_MODES, getWordRunBoard } = load("lib/games/leaderboard-config.ts");
  const { FULL_REWARD_PLAYS_PER_DAY, computeGameRewards } = load("lib/profile/economy.ts");
  const before = await profile(userId);
  const difficulties = ["easy", "easy", "medium", "medium", "medium", "hard", "hard"];
  const base = { userId, slug: "word-run", maxScore: null, durationMs: 30_000, performance: 1.2, recordEligible: true };
  let plays = 0, xp = 0, gold = 0, firstRun;
  for (const mode of Object.keys(WORD_RUN_MODES)) {
    for (const { key } of WORD_RUN_LEVEL_BUCKETS) {
      const board = getWordRunBoard(key, mode);
      const result = { ...base, sessionId: await start("word-run"), score: 1000 - plays,
        difficulty: difficulties[board.cefrLevel - 1], wordRunLevel: board.cefrLevel, wordRunMode: mode };
      firstRun ??= result;
      const [saved, again] = await Promise.all([saveGameScore(result), saveGameScore(result)]);
      assert.ok(saved.ok && again.ok, "Word Run settlement " + mode + " " + key);
      assert.notEqual(saved.receipt.replayed, again.receipt.replayed);
      assert.deepEqual(saved.receipt.rewards, again.receipt.rewards);
      assert.equal(saved.receipt.previousBest, null, "records are isolated by both level and mode");
      assert.ok(saved.receipt.isNewPersonalBest && saved.receipt.isNewGlobalBest);
      assert.equal(saved.receipt.playsToday, plays, "all 28 boards share one daily quota");
      assert.deepEqual(saved.receipt.rewards, computeGameRewards({ difficulty: result.difficulty, performance: base.performance,
        playsToday: plays, isNewPersonalBest: false, isNewGlobalBest: false }));
      assert.equal(saved.receipt.rewards.reduced, plays >= FULL_REWARD_PLAYS_PER_DAY);
      xp += saved.receipt.rewards.xpEarned;
      gold += saved.receipt.rewards.goldEarned;
      plays++;
    }
  }
  const after = await profile(userId);
  assert.deepEqual([after.xp - before.xp, after.gold - before.gold], [xp, gold]);
  const partitions = await query(`select cefr_level,word_run_mode,count(*)::int n from game_scores s
    join games g on g.id=s.game_id where g.slug='word-run' group by cefr_level,word_run_mode`);
  assert.equal(partitions.length, 28);
  assert.ok(partitions.every(row => row.n === 1));
  assert.equal((await first(`select count(*)::int n from game_scores s join games g on g.id=s.game_id
    where g.slug not in ('word-run','brewmaster') and (s.cefr_level is not null or s.word_run_mode is not null)`)).n, 0);
  const lowerRun = { ...firstRun, score: 5 };
  const replayInAnotherMode = await saveGameScore({ ...firstRun, wordRunMode: "riddles" });
  assert.equal(replayInAnotherMode.ok, false);
  const repeat = await saveGameScore({ ...lowerRun, sessionId: await start("word-run") });
  assert.ok(repeat.ok);
  assert.equal(repeat.receipt.previousBest, firstRun.score);
  assert.ok(!repeat.receipt.isNewPersonalBest && !repeat.receipt.isNewGlobalBest);
  const challenger = await saveGameScore({ ...lowerRun, userId: otherId, sessionId: await start("word-run", otherId) });
  assert.ok(challenger.ok && challenger.receipt.isNewPersonalBest && !challenger.receipt.isNewGlobalBest);
  const movementOnly = { ...firstRun, userId: guestId, sessionId: await start("word-run", guestId),
    score: 5000, performance: 0, recordEligible: false };
  const unranked = await saveGameScore(movementOnly);
  assert.ok(unranked.ok && !unranked.receipt.isNewPersonalBest && !unranked.receipt.isNewGlobalBest);
  assert.equal(unranked.receipt.rewards.xpEarned, 0);
  const history = await first("select score,record_eligible from game_scores where user_id=$1 and cefr_level=$2 and word_run_mode=$3",
    [guestId, firstRun.wordRunLevel, firstRun.wordRunMode]);
  assert.deepEqual(history, { score: 5000, record_eligible: false });
  const learning = await saveGameScore({ ...firstRun, userId: guestId, sessionId: await start("word-run", guestId),
    score: firstRun.score + 1 });
  assert.ok(learning.ok && learning.receipt.isNewPersonalBest && learning.receipt.isNewGlobalBest);
  assert.equal(learning.receipt.previousBest, null, "an unranked run must never occupy another learner's place");
  const count = await countScores();
  const balance = await profile(userId);
  const freshSession = await start("word-run");
  for (const invalid of [
    { wordRunLevel: 0 }, { wordRunLevel: 8 }, { wordRunLevel: "1" }, { wordRunLevel: undefined },
    { wordRunMode: "invented" }, { wordRunMode: undefined }, { difficulty: "hard" },
  ]) {
    assert.equal((await saveGameScore({ ...lowerRun, sessionId: freshSession, ...invalid })).ok, false);
  }
  assert.equal((await first("select used_at from game_sessions where id=$1", [freshSession])).used_at, null);
  assert.equal(await countScores(), count);
  assert.deepEqual(await profile(userId), balance);
}

async function guestTests() {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "isolated-fixture-signing-key";
  signedInId = null;
  const actions = load("app/cours/actions.ts");
  const proof = load("lib/courses/guest-proof.ts");
  const server = load("lib/courses/guest-progress-server.ts");
  const bank = load("lib/courses/exercises-server.ts");
  const answers = (course, score) => bank.getCourseNativeQuestions(course).map((item, index) => ({
    id: item.id, choice: index < score ? item.correctAnswer : (item.correctAnswer + 1) % item.options.length,
  }));
  const state = (course) => first("select p.status,p.best_score from user_course_progress p join courses c on c.id=p.course_id where user_id=$1 and course_number=$2", [guestId, course]);
  assert.equal(await actions.keepGuestQuizAction(1, { score: 10 }), false);
  assert.equal(await actions.keepGuestQuizAction(1, answers(1,7)), false);
  assert.equal(await actions.keepGuestQuizAction(1, answers(1,10).slice(1)), false);
  allowCookies = false;
  assert.ok(await actions.keepGuestQuizAction(1, answers(1,8)));
  assert.equal(await actions.confirmGuestQuizAction(1), false, "storage blocked");
  allowCookies = true;
  for (const [course, score] of [[2,9],[1,10],[1,8],[4,9]]) {
    assert.ok(await actions.keepGuestQuizAction(course, answers(course,score)));
    assert.ok(await actions.confirmGuestQuizAction(course));
  }
  const prefix = proof.GUEST_PROOF_PREFIX;
  const later = Date.now() + (proof.GUEST_PROOF_SECONDS + 1) * 1000;
  assert.equal(proof.readGuestScores(cookieJar.getAll(), later).size, 0, "expired proofs");
  jar.set(prefix + "3-9", jar.get(prefix + "2-9")); // A legitimate result belongs to its own course.
  jar.set(prefix + "5-10", "10.zzzzzz." + "a".repeat(43));
  jar.set(prefix + "1-8", proof.signGuestScore(1,8)); // Two tabs saved the same lesson.
  assert.deepEqual(Object.fromEntries(await server.getGuestScores()), { 1: 10, 2: 9, 4: 9 });
  assert.equal((await actions.transferGuestQuizzesAction()).success, false, "only the signed-in account can import");
  signedInId = guestId;
  importFails = true;
  assert.equal((await actions.transferGuestQuizzesAction()).success, false);
  assert.equal((await server.getGuestScores()).size, 3, "keep proofs after failure");
  importFails = false;
  await db.query("update user_course_progress set best_score=10010010 where user_id=$1 and course_id=(select id from courses where course_number=2)", [guestId]);
  const before = await profile(guestId);
  assert.equal(before.gold, 30, "the Auth trigger's profile starts with welcome gold");
  assert.ok((await actions.transferGuestQuizzesAction()).success);
  assert.equal((await server.getGuestScores()).size, 0);
  assert.deepEqual(await state(1), { status: "completed", best_score: 10010010 });
  assert.deepEqual(await state(2), { status: "completed", best_score: 10010010 });
  assert.equal((await state(3)).status, "unlocked");
  assert.deepEqual(await state(4), { status: "locked", best_score: 10010009 });
  assert.equal((await profile(guestId)).xp, before.xp + 160);
  await db.query("select import_guest_quiz_results($1,$2::jsonb)", [guestId, JSON.stringify([{course:1,score:9},{course:2,score:8}])]);
  assert.equal((await profile(guestId)).xp, before.xp + 160, "a repeated import is free of duplicate rewards");
  await assert.rejects(db.query("select import_guest_quiz_results($1,$2::jsonb)", [guestId, JSON.stringify([{course:3,score:9},{course:4,score:7}])]), /Invalid guest quiz/);
  assert.equal((await state(3)).status, "unlocked", "invalid batch rolls back in full");
  const remaining = Array.from({length:48}, (_,i) => ({course:i+3,score:8})).reverse();
  await db.query("select import_guest_quiz_results($1,$2::jsonb)", [guestId, JSON.stringify(remaining)]);
  assert.deepEqual(await state(50), {status:"completed",best_score:10010008});
  assert.equal((await profile(guestId)).xp, before.xp + 50*80);
  assert.equal((await profile(guestId)).gold, before.gold + 50*6);
}

async function audienceTests() {
  await db.exec(`insert into site_visits select date '2026-11-18',(i%1200)::text from generate_series(0,1499) i;
    insert into site_visits values ('2026-11-17','0'),('2026-11-17','extra'),('2026-10-18','old');
    insert into profiles(id,username,role,xp,gold) select gen_random_uuid(), 'fixture-'||i,'teacher',10,5 from generate_series(1,1050) i;`);
  const { value } = await first("select admin_dashboard_summary(date '2026-11-18') value");
  assert.equal(value.totalUsers, 1053);
  assert.equal(value.usersByRole.teachers, 1050);
  assert.equal(value.recentUsers.length, 5);
  assert.equal(value.visitors.totalUniqueVisitors, 1202);
  assert.equal(value.visitors.totalVisits, 1503);
  assert.equal(value.visitors.uniqueVisitorsToday, 1200);
  assert.equal(value.visitors.visitsToday, 1500);
  assert.deepEqual(value.visitors.dailyStats, [
    { date:"2026-11-18", uniqueVisitors:1200, totalVisits:1500 },
    { date:"2026-11-17", uniqueVisitors:2, totalVisits:2 },
  ]);
}

async function authTests() {
  jar.clear();
  await db.query("insert into user_course_progress(course_id,user_id,status) select id,$1,case when course_number=1 then 'unlocked' else 'locked' end from courses", [otherId]);
  // The external identity provider is the only simulated part of signup/login.
  // Each returned account has the profile normally inserted by the Auth trigger.
  const user = { id: otherId, identities: [{}] };
  let session = { user };
  overrides["@/lib/supabase/server"].createSupabaseServerClient = async () => ({ auth: {
    signUp: async ({ options }) => {
      assert.equal(new URL(options.emailRedirectTo).searchParams.get("next"), "/quest", "confirmation keeps the original destination");
      return { data: { user, session }, error: null };
    },
    signInWithPassword: async () => ({ data: { user }, error: null }),
    getSession: async () => ({ data: { session }, error: null }),
  } });
  overrides["next/navigation"].redirect = (location) => { throw Object.assign(new Error("Redirect"), { location }); };
  admin.from = (table) => {
    assert.equal(table, "profiles");
    const q = {
      select: () => q,
      eq: (column, value) => {
        assert.ok(["username","id"].includes(column));
        return { maybeSingle: async () => ({ data: await first("select id from profiles where " + column + "=$1", [value]), error: null }) };
      },
      upsert: async (row, options) => {
        assert.equal(options.ignoreDuplicates, true);
        await db.query("insert into profiles(id,username,xp,gold,level) values($1,$2,$3,$4,$5) on conflict(id) do nothing",
          [row.id,row.username,row.xp,row.gold,row.level]);
        return { error: null };
      },
    };
    return q;
  };
  const courses = load("app/cours/actions.ts");
  const bank = load("lib/courses/exercises-server.ts");
  const pass = (course) => courses.keepGuestQuizAction(course, bank.getCourseNativeQuestions(course).map((item) => ({ id:item.id, choice:item.correctAnswer })));
  const auth = load("app/(public)/auth/actions.ts");
  const form = new FormData();
  for (const [key,value] of Object.entries({ username:"guest_fixture", email:"guest@example.invalid", login:"guest@example.invalid", password:"fixture-only",next:"/quest" })) form.set(key,value);
  const onMap = (e) => e.location === "/quest";
  await pass(1);
  jar.set("eq-class-guest","temporary-class");
  await assert.rejects(auth.signUpAction({}, form), onMap);
  assert.equal(jar.has("eq-class-guest"),false,"a new account cannot reopen the previous guest after logout");
  const afterSignup = await profile(otherId);
  assert.equal(afterSignup.xp,80);
  assert.equal(afterSignup.gold,36);
  await pass(2);
  session = null; // Email confirmation still pending.
  jar.set("eq-class-guest","temporary-class");
  assert.ok((await auth.signUpAction({}, form)).success);
  assert.equal(jar.has("eq-class-guest"),true,"a pending signup keeps the current class usable");
  assert.deepEqual(await profile(otherId),afterSignup);
  assert.equal(await courses.confirmGuestQuizAction(2), true);
  session = { user };
  await assert.rejects(auth.loginAction({},form),onMap);
  assert.equal(jar.has("eq-class-guest"),false,"signing in releases the shared device");
  assert.equal((await profile(otherId)).xp,160);
  assert.equal(await courses.confirmGuestQuizAction(2), false);
  await assert.rejects(auth.loginAction({},form),onMap);
  assert.equal((await profile(otherId)).xp,160);

  const guest = load("lib/courses/guest-progress-server.ts");
  const tokens = load("lib/placement/placement-token.ts");
  allowCookies = false;
  await guest.keepGuestPlacement(tokens.createPlacementToken(2));
  assert.equal((await guest.getGuestProgress()).placementChapter,null,"device declined the placement cookie");
  allowCookies = true;
  await pass(5); await pass(11);
  await guest.keepGuestPlacement(tokens.createPlacementToken(2));
  assert.equal(await guest.keepGuestPlacement(tokens.createPlacementToken(1)),2,"lower retake preserves the earlier result");
  await db.query("update user_course_progress set status='in_progress',best_score=10010007 where user_id=$1 and course_id=(select id from courses where course_number=3)",[otherId]);
  const before = await profile(otherId);
  importFails = true;
  await assert.rejects(auth.loginAction({},form),onMap);
  assert.equal((await guest.getGuestProgress()).placementChapter,2);
  assert.deepEqual(await profile(otherId),before);
  importFails = false;
  await db.exec(`reset role; create function fail_placement_write() returns trigger language plpgsql as $$
    begin raise exception 'test: unavailable profile write'; end $$;
    create trigger fail_placement before update of placement_chapter on profiles for each row execute function fail_placement_write();
    set role service_role;`);
  await assert.rejects(auth.loginAction({},form),onMap);
  assert.deepEqual(await profile(otherId),before,"the final write failure rolls back the rewards of both quizzes");
  assert.equal(await courses.confirmGuestQuizAction(5),true);
  assert.equal((await guest.getGuestProgress()).placementChapter,2);
  await db.exec("reset role; drop trigger fail_placement on profiles; set role service_role");
  await assert.rejects(auth.loginAction({},form),onMap);
  assert.equal((await profile(otherId)).xp,before.xp+160,"only signed quizzes 5 and 11 pay");
  assert.equal((await profile(otherId)).gold,before.gold+12);
  assert.equal((await guest.getGuestProgress()).placementChapter,null);
  const rows = await query("select course_number,status,best_score from user_course_progress join courses on courses.id=course_id where user_id=$1 order by course_number", [otherId]);
  assert.deepEqual(rows.slice(0,12).map((r) => r.status),[...Array(11).fill("completed"),"unlocked"]);
  assert.equal(rows[4].best_score,10010010);
  assert.equal(rows[9].best_score,8000000);
  const telemetry = load("lib/courses/mission-telemetry.ts");
  assert.ok(telemetry.isCoursePlacementSkip(rows[2].best_score));
  assert.equal(telemetry.decodeCourseMissionTelemetry(rows[2].best_score).quizScore,7);
  const older = await first("select apply_verified_placement($1,1,'[]') chapter",[otherId]);
  assert.equal(older.chapter,2);
  assert.equal((await profile(otherId)).xp,before.xp+160);
}

async function retryControlsTest() {
  const pending = [];
  const refs = [], states = [];
  let cursor = 0, cleanup;
  const fakeReact = {
    useRef(initial) { const i=cursor++; return refs[i] ??= { current:initial }; },
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = initial;
      return [states[i], (value) => { states[i] = typeof value === "function" ? value(states[i]) : value; }];
    },
    useEffect(effect) { if (!cleanup) cleanup = effect(); },
    useMemo: (factory) => factory(),
    useCallback: (fn) => fn,
  };
  overrides.react = fakeReact;
  overrides["@/lib/games/game-session-server"] = { startGameSession: () => new Promise((resolve) => pending.push(resolve)) };
  const savedWindow = global.window;
  const originalFetch = global.fetch;
  const timers = [];
  global.window = { setTimeout: (fn) => timers.push(fn) };
  const use = load("components/play/use-game-session.ts").useGameSession;
  const render = () => { cursor=0; return use("flashback",true); };
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  try {
    render().begin();
    pending.shift()({ok:false,retryable:true}); await flush();
    pending.shift()({ok:true,sessionId:"first"});
    const first = await render().finish(123);
    assert.equal(first.sessionId,"first");
    let sends = 0;
    const saved = first.save(async () => {
      sends += 1;
      if (sends === 1) throw new Error("lost response");
      if (sends === 2) return { success:false,retryable:true };
      return { success:true, receipt:"original score" };
    });
    await flush();
    timers.shift()(); await flush();
    const retry = render().retryScore;
    assert.equal(typeof retry,"function");
    retry(); retry();
    assert.equal((await saved).receipt,"original score");
    assert.equal(sends,3,"double click must send the manual retry only once");
    render().begin();
    const oldRound = render().finish(100);
    render().begin(); // Another round starts before the older start response arrives.
    pending.shift()({ok:true,sessionId:"old"});
    const detached = await oldRound;
    let oldCalls = 0;
    void detached.save(async () => { oldCalls++; return {success:false,retryable:true}; });
    await flush(); timers.shift()(); await flush();
    assert.equal(oldCalls,2);
    assert.equal(render().retryScore,null,"an older result cannot replace the current round's controls");
    pending.shift()({ok:true,sessionId:"new"});
    const current = await render().finish(100);
    assert.equal(current.sessionId,"new");
    assert.equal((await current.save(async () => ({ success:false,error:"invalid" }))).success,false);
    assert.equal(render().retryScore,null);
    const gameEvents = [];
    global.fetch = async (url, options) => {
      assert.equal(url,"/api/parties-invitees");
      assert.equal(options.credentials,"omit");
      gameEvents.push(JSON.parse(options.body));
      return { ok:true };
    };
    const guest = () => { cursor=0; return use("flashback",false); };
    global.window.location = { pathname:"/play/flashback" };
    guest().begin(); guest().finishGuest(); guest().finishGuest();
    guest().begin(); guest().cancel(); guest().finishGuest();
    global.window.location.pathname = "/activite-classe/jeu/flashback";
    guest().begin(); guest().finishGuest();
    assert.deepEqual(gameEvents,["started","finished","started"].map(event=>({game:"flashback",event})));
  } finally {
    cleanup?.();
    global.window = savedWindow;
    global.fetch = originalFetch;
  }
}

(async () => {
  try {
    await setup();
    await scoreTests();
    console.log("PASS Nine actual score actions, repeated delivery, rollback, rewards and records on PostgreSQL");
    await arenaTests();
    console.log("PASS Arena server replay, capped record awards, partial and zero finishes, three ranking buckets, retries and one daily quota");
    await retryControlsTest();
    console.log("PASS Transient start failure, lost result, manual retry, double click and rapid restart controls");
    await guestTests();
    console.log("PASS Server-graded guest proofs, blocked storage, failed import, existing account and 50th mission");
    await authTests();
    console.log("PASS Signup with an open session, deferred verification, login and repeated login import the correct account");
    await audienceTests();
    console.log("PASS Role permissions and complete audience aggregates beyond the 1,000-row API limit");
    await wordRunBoardTests();
    console.log("PASS Word Run 28 independent records, session replay, shared daily rewards and rejected categories");
    await brewmasterBoardTests();
    console.log("PASS Brewmaster eight independent records, session replay, shared daily rewards and rejected categories");
    await soundcasterBoardTests();
    await trackBoardTests();
    console.log("PASS Soundcaster four power leaderboards, shared daily rewards, one credit per run and invalid categories");
    await brewmasterRosterTests();
    console.log("PASS Brewmaster restricts roster, session starts and score submissions to the player's collection");
  } finally {
    await db.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
