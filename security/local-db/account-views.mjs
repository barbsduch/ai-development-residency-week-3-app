// Positive product contracts for the throwaway PGlite fixtures in regression.mjs.
// No external database, credentials, or network access.
import assert from "node:assert/strict";

export async function checkAccountViews(db) {
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  const dancers = await rows("select user_id from public.dancer_preferences order by user_id");
  const hosts = await rows("select user_id from public.organiser_profiles order by user_id");
  assert.equal(dancers.length, 2);
  assert.equal(hosts.length, 2);
  const [night] = await rows("select id from public.nights where status='on' and published");
  const enter = async id => {
    await db.exec("reset role");
    await rows("select set_config('request.jwt.claim.sub',$1,true)", [id ?? ""]);
    await db.exec(id ? "set local role authenticated" : "set local role anon");
    assert.deepEqual(await rows("select auth.uid() as id"), [{ id: id ?? null }]);
  };

  await db.exec("begin");
  try {
    // The onboarding contract permits only these two permanent account types.
    assert.deepEqual(await rows("select unnest(enum_range(null::public.account_type))::text as kind order by kind"),
      [{kind:"dancer"}, {kind:"organiser"}]);
    await db.exec("savepoint incomplete_signup");
    await assert.rejects(rows(`insert into auth.users(id,raw_user_meta_data)
      values (gen_random_uuid(),'{"account_type":"unassigned","confirmed_18_plus":true,"privacy_version":"2026-12-v1"}')`),
      {code: "P0001", message: /Sign-up needs account_type/});
    await db.exec("rollback to incomplete_signup; release incomplete_signup");
    await enter(hosts[0].user_id);
    assert.deepEqual(await rows("select account_type from public.profiles"), [{account_type:"organiser"}]);
    assert.deepEqual(await rows(`select has_column_privilege(current_user,'public.profiles','account_type','UPDATE') as editable`),
      [{editable:false}]);
    console.log("PASS DB-17 two permitted types, unsupported signup refused, organiser account type read-only");
    for (const { user_id } of dancers) {
      await enter(user_id);
      assert.deepEqual(await rows("select id from public.profiles"), [{ id: user_id }]);
      assert.deepEqual(await rows("select user_id from public.dancer_preferences"), [{ user_id }]);
      await rows("insert into public.night_plans(night_id,kind) values ($1,'going')", [night.id]);
    }
    console.log("PASS DB-02 both dancers see only their own profile and preferences");
    for (const { user_id } of dancers) {
      await enter(user_id);
      assert.deepEqual(await rows("select user_id from public.night_plans"), [{ user_id }]);
      assert.deepEqual(await rows("update public.dancer_preferences set city='glasgow' returning user_id"), [{ user_id }]);
      assert.deepEqual(await rows("update public.night_plans set solo=true returning user_id"), [{ user_id }]);
    }
    console.log("PASS DB-03 only the signed-in dancer's preferences changed");
    // Use separate fixed-size events for the two display cases.
    await enter(hosts[0].user_id);
    const [single] = await rows(`insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude)
      values (auth.uid(),'Single',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3) returning id`);
    await enter(dancers[0].user_id);
    await rows("insert into public.night_plans(night_id,kind) values ($1,'going')", [single.id]);
    await enter(null);
    for (const [event, total] of [[single, 1], [night, 2]]) {
      assert.deepEqual(await rows("select public.attendance_total($1) as total", [event.id]), [{ total }]);
      assert.deepEqual(await rows("select * from public.night_crowd($1)", [event.id]), []);
    }
    console.log("OBSERVED DM-08 visitor totals were 1 and 2 on separate events, both with no breakdown");
    await enter(hosts[0].user_id);
    assert.deepEqual(await rows("delete from public.nights where id=$1 returning id", [single.id]), [single]);
    for (const { user_id } of dancers) {
      await enter(user_id);
      assert.deepEqual(await rows("delete from public.night_plans returning user_id"), [{ user_id }]);
    }
    console.log("PASS DB-10 personal plan lists, updates and removals remained account-specific");

    for (const { user_id } of hosts) {
      await enter(user_id);
      assert.deepEqual(await rows("select user_id from public.organiser_profiles"), [{ user_id }]);
      assert.deepEqual(await rows("update public.organiser_profiles set public_name='Fixture host' returning user_id"), [{ user_id }]);
      await rows(`insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude,published)
        values (auth.uid(),'Draft',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3,false)`);
    }
    console.log("PASS DB-04 both organisers see and update only their own profile");
    for (const { user_id } of [...hosts, { user_id: null }]) {
      await enter(user_id);
      assert.deepEqual(await rows("select organiser_id from public.nights where not published"),
        user_id ? [{ organiser_id: user_id }] : []);
      assert.deepEqual(await rows("select name from public.night_feed order by name"),
        [{name:"Sample"}, {name:"Sample"}]);
    }
    console.log("PASS DB-09 each organiser sees one own draft, visitors see none, feed contains both published fixtures only");
    // Publish both drafts before editing so each organiser can see both listings.
    for (const { user_id } of hosts) {
      await enter(user_id);
      assert.deepEqual(await rows("update public.nights set published=true where not published returning organiser_id"),
        [{organiser_id: user_id}]);
    }
    for (const { user_id } of hosts) {
      await enter(user_id);
      const visible = await rows("select id from public.nights where name='Draft'");
      assert.equal(visible.length, 2);
      assert.deepEqual(await rows("update public.nights set price_pence=500 where name='Draft' returning organiser_id"),
        [{organiser_id: user_id}]);
    }
    for (const { user_id } of hosts) {
      await enter(user_id);
      assert.deepEqual(await rows("delete from public.nights where name='Draft' returning organiser_id"),
        [{organiser_id: user_id}]);
    }
    console.log("PASS DB-05 organiser updates and deletions applied only to owned listings");
  } finally {
    await db.exec("rollback");
  }
  assert.deepEqual(await rows("select count(*)::int as n from public.nights"), [{n:2}]);
  assert.deepEqual(await rows("select count(*)::int as n from public.night_plans"), [{n:0}]);
}
