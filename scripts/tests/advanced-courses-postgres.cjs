// Exercise the upgraded curriculum against historical mission states in an isolated database.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { PGlite } = require("@electric-sql/pglite");

async function run() {
  const db = new PGlite();
  const migrate = (file) => db.exec(fs.readFileSync(path.join(__dirname, "../../supabase/migrations", file), "utf8"));
  const one = async (sql, args = []) => (await db.query(sql, args)).rows[0];
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql as $$select null::uuid$$;
      create table profiles(id uuid primary key, role text, username text, placement_chapter int, placement_at timestamptz, xp int default 0, gold int default 0, level int default 1, updated_at timestamptz);
      create table courses(id uuid primary key default gen_random_uuid(),course_number int unique,reward_xp int default 80,reward_gold int default 6);
      create table user_course_progress(id uuid primary key default gen_random_uuid(),user_id uuid,course_id uuid,status text,best_score int default 0,completed_at timestamptz,updated_at timestamptz,unique(user_id,course_id));
      create table class_assignments(course_id int check(course_id between 1 and 50));
      create table class_members(user_id uuid,class_id uuid,joined_at timestamptz);
      create table classes(id uuid primary key,teacher_id uuid,name text);
      create table games(id uuid primary key,slug text);
      create table game_scores(id uuid primary key,user_id uuid,game_id uuid,score int,difficulty text,created_at timestamptz);
      create table adventure_checkpoints(user_id uuid,mission int,stage int,updated_at timestamptz,draft jsonb);
    `);
    await migrate("2026-10-10_03_chapter_exams.sql");
    await migrate("20261128145417_learner_activity_reports.sql");
    await migrate("20261202130000_advanced_courses.sql");
    // Match historical grants in production when a fixture creates the final functions for the first time.
    await db.exec(`grant all on all tables in schema public to service_role;
      set role service_role; insert into courses(course_number) select generate_series(1,70);`);
    const pupils = Array.from({ length: 6 }, randomUUID);
    for (const id of pupils) {
      await db.exec("reset role");
      await db.query("insert into auth.users values($1)", [id]);
      await db.exec("set role service_role");
      await db.query("insert into profiles(id) values($1)", [id]);
      await db.query("insert into user_course_progress(user_id,course_id,status) select $1,id,case when course_number=1 then 'unlocked' else 'locked' end from courses", [id]);
    }
    const [regular, placed, advanced, beginner, returning, guest] = pupils;
    const status = (user, n) => one("select status,best_score from user_course_progress join courses on courses.id=course_id where user_id=$1 and course_number=$2", [user,n]);
    const graduate = (user, n) => one("select complete_course_mission_and_grant_rewards($1,id,80,6) result from courses where course_number=$2", [user,n]);
    // An existing student started the continuous lesson while it came second.
    await graduate(returning, 1);
    assert.equal((await status(returning, 2)).status, "unlocked");
    await db.query("update user_course_progress set status='in_progress',best_score=10010007 from courses c where c.id=course_id and user_id=$1 and c.course_number=2", [returning]);
    await db.exec("reset role");
    await migrate("20261215193037_present_simple_before_continuous.sql");
    await db.exec("set role service_role");
    const order = (await one("select array_agg(course_number order by course_guided_position(course_number)) ids from courses")).ids;
    assert.deepEqual(order.slice(0, 5), [1, 3, 2, 4, 5]);
    assert.deepEqual(order.slice(40, 45), [44, 41, 42, 43, 45]);
    assert.deepEqual(await status(returning, 2), {status:"in_progress", best_score:10010007});
    assert.equal((await graduate(returning, 2)).result.granted, true);
    assert.equal((await status(returning, 4)).status, "unlocked");
    assert.equal((await graduate(returning, 3)).result.granted, true);
    assert.deepEqual(await status(returning, 2), {status:"completed", best_score:10010007});
    await graduate(beginner, 1);
    assert.equal((await status(beginner, 3)).status, "unlocked");
    assert.equal((await status(beginner, 2)).status, "locked");
    await assert.rejects(graduate(beginner, 2), /Course is locked/);
    for (const [current, next] of [[3, 2], [2, 4]]) {
      assert.equal((await graduate(beginner, current)).result.granted, true);
      assert.equal((await status(beginner, next)).status, "unlocked");
      assert.equal((await graduate(beginner, current)).result.granted, false);
    }
    const transfer = () => one("select import_guest_quiz_results($1,$2)", [guest, JSON.stringify([{course:2,score:9},{course:1,score:10},{course:3,score:8}])]);
    await transfer();
    await transfer();
    assert.deepEqual(await status(guest, 3), {status:"completed", best_score:10010008});
    assert.deepEqual(await status(guest, 2), {status:"completed", best_score:10010009});
    assert.equal((await status(guest, 4)).status, "unlocked");
    assert.equal((await one("select xp from profiles where id=$1", [guest])).xp, 240);
    await db.query("update user_course_progress set status='completed' from courses c where c.id=course_id and user_id=$1 and c.course_number<40", [regular]);
    for (const [current,next] of [[40,44],[44,41],[41,42],[42,43],[43,45]]) {
      assert.equal((await graduate(regular,current)).result.granted,true);
      assert.equal((await status(regular,next)).status,"unlocked");
      assert.equal((await graduate(regular,current)).result.granted,false);
    }
    assert.equal((await one("select apply_verified_placement($1,5,'[]') chapter", [placed])).chapter,5);
    assert.deepEqual(await status(placed,40),{status:"completed", best_score:8000000});
    assert.equal((await status(placed,44)).status,"unlocked");
    assert.equal((await status(placed,41)).status,"locked");
    await one("select apply_verified_placement($1,7,$2::jsonb)",[advanced,JSON.stringify([{course:61,score:9},{course:62,score:8},{course:70,score:10}])]);
    assert.deepEqual(await status(advanced,60),{status:"completed",best_score:8000000});
    assert.equal((await status(advanced,61)).status,"completed");
    assert.equal((await status(advanced,62)).status,"completed");
    assert.equal((await status(advanced,63)).status,"unlocked");
    assert.equal((await status(advanced,70)).status,"locked");
    assert.equal((await one("select xp from profiles where id=$1",[advanced])).xp,160);
    for (const n of [51,60,61,70]) {
      const attempt=randomUUID();
      await db.query("insert into class_assignments values($1)",[n]);
      await one("select record_learning_checkpoint($1,$2,$3,8,10)",[advanced,n,attempt]);
      await one("select record_learning_checkpoint($1,$2,$3,8,10)",[advanced,n,attempt]);
      assert.equal((await one("select count(*)::int n from learner_quizzes where user_id=$1 and course_number=$2",[advanced,n])).n,1);
    }
    for (const chapter of [6,7]) {
      const exam = () => one("select record_chapter_exam_and_grant_rewards($1,$2,12,15,320,28) result",[advanced,chapter]);
      assert.equal((await exam()).result.firstPass,true);
      assert.equal((await exam()).result.firstPass,false);
    }
    await assert.rejects(db.query("insert into class_assignments values(71)"));
    await assert.rejects(db.query("select apply_verified_placement($1,8,'[]')",[placed]));
    console.log("PASS PostgreSQL: 1 → 3 → 2 → 4, existing scores, guest import, 44 before 41, B2+ placement, assignments, reading and exam receipts.");
  } finally { await db.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
