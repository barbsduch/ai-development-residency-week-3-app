// Run only the repository's SQL regression suite inside a new in-memory database.
// The mocks deliberately have no connection to hosted Auth, Storage or PostgREST.
import assert from "node:assert/strict";
import { checkAccountViews } from "./account-views.mjs";
import { checkPermissions } from "./permissions.mjs";
import { checkAttendance } from "./attendance.mjs";
import { checkEventLimits } from "./event-validation.mjs";
import { checkAbuseCases } from "./abuse-cases.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("../../supabase/", import.meta.url);
const sql = name => readFileSync(new URL(name, root), "utf8");
const db = new PGlite();

async function accounts() {
  // The script reports its assertions via a deliberate exception to undo changes.
  await assert.rejects(db.exec(sql("tests/slice1_rules_test.sql")), error => {
    if (!error.message.startsWith("TEST RESULTS (all changes cancelled)")) return false;
    const results = error.message.trim().split("\n").slice(1);
    assert.equal(results.length, 17);
    results.forEach((line, i) => assert.ok(line.startsWith("PASS T" + (i + 1) + " "), line));
    console.log(results.join("\n"));
    return true;
  });
}

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create schema storage;
    grant usage on schema auth to anon, authenticated;
    create table auth.users (
      id uuid primary key, instance_id uuid, aud text, role text, email text,
      raw_user_meta_data jsonb, raw_app_meta_data jsonb
    );
    create function auth.uid() returns uuid language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),
        nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
    $$;
    create function storage.foldername(text) returns text[] language sql immutable as $$
      select (string_to_array($1,'/'))[1:cardinality(string_to_array($1,'/')) - 1]
    $$;
    create table storage.objects(bucket_id text, name text);
    create table storage.buckets(
      id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
    );
  `);
  for (const file of readdirSync(new URL("migrations/", root)).filter(f => f.endsWith(".sql")).sort()) {
    await db.exec(sql("migrations/" + file));
    console.log("Applied", file);
  }
  const tables = await db.query("select tablename, rowsecurity from pg_tables where schemaname='public'");
  console.table(tables.rows);
  assert.equal(tables.rows.length, 5);
  assert.ok(tables.rows.every(t => t.rowsecurity));
  const views = await db.query("select relname, reloptions from pg_class where relnamespace='public'::regnamespace and relkind='v'");
  assert.deepEqual(views.rows, [{ relname: "night_feed", reloptions: ["security_invoker=true"] }]);
  console.log("PASS night_feed uses caller permissions");
  await checkPermissions(db);
  await accounts();
  await db.exec(`
    insert into auth.users(id,raw_app_meta_data,raw_user_meta_data)
    select gen_random_uuid(), jsonb_build_object('is_demo',true),
      jsonb_build_object('account_type',kind,'confirmed_18_plus',true,'privacy_version','2026-12-v1')
    from (values ('dancer'),('dancer'),('organiser'),('organiser')) t(kind);
    insert into public.nights(
      organiser_id,name,starts_at,ends_at,venue_name,address,city,latitude,longitude,status,is_demo
    )
    select (select user_id from public.organiser_profiles limit 1),'Sample',
      now()+interval '1 day',now()+interval '2 days','Test','Test','edinburgh',55,-3,
      s::public.night_status,true from (values ('on'),('cancelled')) t(s);
  `);
  for (const name of ["night_plans_test.sql", "cancelled_plans_test.sql"]) {
    await db.exec(sql("tests/" + name));
    console.log("PASS", name);
  }
  await checkAttendance(db);
  await checkEventLimits(db);
  await checkAccountViews(db);
  await checkAbuseCases(db);
} finally {
  await db.close();
}
