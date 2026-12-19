// Week 6 abuse cases: each test tries something a dishonest account might try,
// against the throwaway in-memory database built by regression.mjs.
// No hosted database, no credentials, no network. Every change is rolled back.
import assert from "node:assert/strict";

export async function checkAbuseCases(db) {
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  const enter = async id => {
    await db.exec("reset role");
    await rows("select set_config('request.jwt.claim.sub',$1,true)", [id ?? ""]);
    await db.exec(id ? "set local role authenticated" : "set local role anon");
  };
  // One attempt inside a savepoint, so a refused attempt doesn't end the transaction.
  let n = 0;
  const attempt = async (who, sql, args = []) => {
    const sp = "a" + ++n;
    await db.exec("reset role");
    await db.exec("savepoint " + sp);
    try {
      await enter(who);
      const out = await rows(sql, args);
      await db.exec("reset role");
      await db.exec("release " + sp);
      return { ok: true, rows: out };
    } catch (error) {
      await db.exec("rollback to " + sp + "; release " + sp);
      await db.exec("reset role");
      return { ok: false, code: error.code, message: error.message };
    }
  };
  const refused = (r, label) => assert.equal(r.ok, false, label + " was accepted: " + JSON.stringify(r.rows));
  // A night insert; `extra` adds one column, e.g. ["source_url", "javascript:alert(1)"].
  const night = (owner, extra) => [
    `insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude${extra ? "," + extra[0] : ""})
     values ($1,'Abuse test',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3${extra ? ",$2" : ""}) returning id`,
    extra ? [owner, extra[1]] : [owner]];

  await db.exec("begin");
  try {
    // Three extra synthetic dancers so a crowd of 3+ can be built (all rolled back).
    await db.exec(`insert into auth.users(id,raw_user_meta_data)
      select gen_random_uuid(), '{"account_type":"dancer","confirmed_18_plus":true,"privacy_version":"2026-12-v1"}'::jsonb
      from generate_series(1,3)`);
    const dancers = (await rows("select user_id from public.dancer_preferences order by user_id")).map(r => r.user_id);
    const hosts = (await rows("select user_id from public.organiser_profiles order by user_id")).map(r => r.user_id);
    assert.ok(dancers.length >= 5 && hosts.length >= 2);
    const [dA, dB] = dancers, [oA, oB] = hosts;

    // ---- DB-06: organiser A creates a night owned by organiser B ----
    refused(await attempt(oA, ...night(oB)), "DB-06 organiser A posting as organiser B");
    const own = await attempt(oA, ...night(oA));
    assert.ok(own.ok, "control: organiser A posting own night failed: " + own.message);
    const nightA = own.rows[0].id;
    console.log("PASS DB-06 an organiser cannot create a night owned by another organiser (own night: allowed)");

    // ---- DM-01: a dancer posts a night (as self, and as an organiser) ----
    const asSelf = await attempt(dA, ...night(dA));
    refused(asSelf, "DM-01 dancer posting as self");
    refused(await attempt(dA, ...night(oA)), "DM-01 dancer posting as an organiser");
    console.log(`PASS DM-01 a dancer cannot post a night (as self: error ${asSelf.code}; as an organiser: refused)`);

    // ---- DB-11: dancer A creates a plan in dancer B's name ----
    refused(await attempt(dA, "insert into public.night_plans(user_id,night_id,kind) values ($1,$2,'going') returning user_id", [dB, nightA]),
      "DB-11 plan in another dancer's name");
    console.log("PASS DB-11 a dancer cannot create a plan in another dancer's name");

    // ---- DB-12: plans on past and unpublished nights ----
    await db.exec("reset role");
    const [past] = await rows(`insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude)
      values ($1,'Past',now()-interval '2 days',now()-interval '1 day','Studio','Sample','edinburgh',55,-3) returning id`, [oA]);
    const [draft] = await rows(`insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude,published)
      values ($1,'Draft',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3,false) returning id`, [oA]);
    for (const [label, id] of [["past", past.id], ["unpublished", draft.id]])
      for (const kind of ["saved", "going"])
        refused(await attempt(dA, "insert into public.night_plans(night_id,kind) values ($1,$2) returning night_id", [id, kind]),
          `DB-12 ${kind} plan on a ${label} night`);
    console.log("PASS DB-12 no saved or going plan on a past or unpublished night");

    // ---- DB-18: what a visitor gets from the base nights table vs the feed view ----
    await enter(null);
    const base = Object.keys((await rows("select * from public.nights limit 1"))[0] ?? {});
    const feed = (await rows(`select column_name from information_schema.columns
      where table_schema='public' and table_name='night_feed'`)).map(r => r.column_name);
    await db.exec("reset role");
    assert.ok(base.length > 0, "visitor could not read nights at all");
    const extra = base.filter(c => !feed.includes(c)).sort();
    console.log("OBSERVED DB-18 a visitor can read the base nights table; columns beyond night_feed:", extra.join(", "));

    // ---- PR-02 / DS-05: dangerous links and injection text at the database ----
    for (const extraCol of [["source_url", "javascript:alert(1)"], ["ticket_url", "javascript:alert(1)"],
      ["source_url", "data:text/html,<script>alert(1)</script>"], ["image_url", "http://plain-http.example/p.jpg"],
      ["image_url", "javascript:alert(1)"]])
      refused(await attempt(oA, ...night(oA, extraCol)), "PR-02 " + extraCol.join("="));
    for (const link of ["javascript:alert(1)", "javascript://example.com/%0aalert(1)", "data:text/html,x"])
      refused(await attempt(oA, "update public.organiser_profiles set public_link=$1 returning user_id", [link]), "PR-02 organiser link " + link);
    const inj = await attempt(oA, ...night(oA, ["description", "'); drop table public.profiles; -- <script>alert(1)</script>"]));
    assert.ok(inj.ok, "injection text should be stored as plain text: " + inj.message);
    const fn = await attempt(null, "select public.attendance_total($1::uuid) as n", ["00000000-0000-0000-0000-000000000000' or '1'='1"]);
    refused(fn, "DS-05 injection text passed as a night id");
    assert.equal((await rows("select count(*)::int as n from pg_tables where schemaname='public' and tablename='profiles'"))[0].n, 1);
    console.log("PASS PR-02 javascript:, data: and plain-http links refused by database rules");
    console.log("PASS DS-05 SQL and script text stored as plain data; injection text as an id refused; tables intact");

    // ---- PR-03 / DM-02: allowed today, need a product decision ----
    const pixel = await attempt(oA, ...night(oA, ["image_url", "https://tracker.example/pixel.gif"]));
    const future = await attempt(oA, "insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude,confirmed_at) values ($1,'Future confirm',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3,now()+interval '1 year') returning id", [oA]);
    console.log(`OBSERVED PR-03 an organiser can point a night photo at any https site: ${pixel.ok ? "accepted" : "refused"}`);
    console.log(`OBSERVED DM-02 an organiser can set "confirmed" to a date a year ahead: ${future.ok ? "accepted" : "refused"}`);

    // ---- SV-02: functions called directly, outside the screens ----
    await enter(null);
    assert.equal((await rows("select public.organiser_public_name($1) as n", [dA]))[0].n, null);
    assert.equal((await rows("select public.attendance_total($1) as n", [draft.id]))[0].n, null);
    assert.deepEqual(await rows("select * from public.night_crowd($1)", [draft.id]), []);
    await db.exec("reset role");
    for (const f of ["handle_new_user()", "set_updated_at()", "check_organiser_onboarding_done()", "keep_organiser_required_fields()"])
      for (const role of ["anon", "authenticated"])
        assert.equal((await rows(`select has_function_privilege('${role}','public.${f}','execute') as x`))[0].x, false, f + " " + role);
    refused(await attempt(null, "select public.delete_my_account()"), "SV-02 visitor delete_my_account");
    console.log("PASS SV-02 called directly, functions give a visitor nothing about dancers or drafts; internal functions not callable");

    // ---- DM-09 / DM-04: learning one person's role from the crowd counts ----
    await db.exec("reset role");
    await rows("update public.dancer_preferences set dance_role = case when user_id=$1 then 'lead' when user_id=$2 then 'follow' else 'both' end",
      [dancers[0], dancers[1]]);
    for (const d of dancers.slice(0, 3)) {
      const r = await attempt(d, "insert into public.night_plans(night_id,kind) values ($1,'going') returning user_id", [nightA]);
      assert.ok(r.ok, r.message);
    }
    await enter(null);
    const before = (await rows("select * from public.night_crowd($1)", [nightA]))[0];
    await db.exec("reset role");
    await rows("update public.dancer_preferences set dance_role='lead' where user_id=$1", [dancers[3]]);
    const joined = await attempt(dancers[3], "insert into public.night_plans(night_id,kind,solo) values ($1,'going',true) returning user_id", [nightA]);
    assert.ok(joined.ok, joined.message);
    await enter(null);
    const after = (await rows("select * from public.night_crowd($1)", [nightA]))[0];
    await db.exec("reset role");
    const diff = Object.fromEntries(Object.keys(after).map(k => [k, after[k] - before[k]]));
    assert.deepEqual(diff, { leads: 1, follows: 0, both_roles: 0, solo: 1 });
    console.log("FAIL DM-09 comparing the crowd counts before and after one person joins shows that person's role and that they came alone:", JSON.stringify(diff));
    const [n3] = await rows(`insert into public.nights(organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude)
      values ($1,'Three',now()+interval '1 day',now()+interval '2 days','Studio','Sample','edinburgh',55,-3) returning id`, [oB]);
    await rows("update public.dancer_preferences set dance_role='follow' where user_id = any($1)", [dancers.slice(0, 3)]);
    for (const d of dancers.slice(0, 3))
      assert.ok((await attempt(d, "insert into public.night_plans(night_id,kind) values ($1,'going') returning user_id", [n3.id])).ok);
    await enter(null);
    const same = (await rows("select * from public.night_crowd($1)", [n3.id]))[0];
    await db.exec("reset role");
    assert.equal(same.follows, 3);
    console.log("FAIL DM-04 when all 3+ people going share one role, the breakdown reveals each person's role:", JSON.stringify(same));

    // ---- ST-01 / ST-02 / ST-05: storage rules on night-images (policy level) ----
    await db.exec(`alter table storage.objects enable row level security;
      grant usage on schema storage to anon, authenticated;
      grant select, insert, update, delete on storage.objects to authenticated`);
    const up = (who, name) => attempt(who, "insert into storage.objects(bucket_id,name) values ('night-images',$1) returning name", [name]);
    refused(await up(dA, `${dA}/photo.jpg`), "ST-01 dancer upload to own folder");
    console.log("PASS ST-01 a dancer cannot upload a night photo (rule level)");
    refused(await up(oA, `${oB}/photo.jpg`), "ST-02 organiser A upload into B's folder");
    assert.ok((await up(oB, `${oB}/photo.jpg`)).ok, "control: organiser B upload to own folder");
    for (const [label, sql] of [["change", "update storage.objects set name=name||'x' where name like $1 returning name"],
      ["delete", "delete from storage.objects where name like $1 returning name"],
      ["list", "select name from storage.objects where name like $1"]]) {
      const r = await attempt(oA, sql, [`${oB}/%`]);
      assert.ok(r.ok && r.rows.length === 0, `ST-02 ${label} on B's photo by A: ${JSON.stringify(r)}`);
    }
    refused(await attempt(null, "select name from storage.objects"), "ST-02 visitor listing");
    console.log("PASS ST-02 organiser A cannot upload into, change, delete or list organiser B's photos (rule level)");
    refused(await up(oA, `../${oB}/photo.jpg`), "ST-05 leading ../");
    refused(await up(oA, "photo.jpg"), "ST-05 no folder");
    const sneaky = await up(oA, `${oA}/../${oB}/photo.jpg`);
    console.log(`OBSERVED ST-05 the rule checks only the first folder: "<A>/../<B>/photo.jpg" was ${sneaky.ok ? "accepted by the rule (the Storage service must refuse or normalise it)" : "refused"}`);
  } finally {
    await db.exec("reset role");
    await db.exec("rollback");
  }
}
