// Check the migration contract using only the catalog of a new PGlite instance.
// These assertions never read application records or make network requests.
import assert from "node:assert/strict";

export async function checkPermissions(db) {
  const locked = [
    ["nights", "is_demo"], ["nights", "going_count"],
    ["profiles", "account_type"], ["profiles", "confirmed_18_plus_at"],
  ];
  for (const [table, field] of locked) {
    for (const role of ["anon", "authenticated"]) {
      const result = await db.query(`
        select has_column_privilege($1::name, $2::text, $3::text, 'INSERT') as can_insert,
               has_column_privilege($1::name, $2::text, $3::text, 'UPDATE') as can_update
      `, [role, "public." + table, field]);
      assert.deepEqual(result.rows, [{ can_insert: false, can_update: false }], field + " grants");
    }
  }
  console.log("PASS DB-07 direct insert and update grants exclude four locked fields for both client roles");

  const privateTables = ["profiles", "dancer_preferences", "organiser_profiles", "night_plans"];
  for (const table of privateTables) {
    const result = await db.query(`
      select has_any_column_privilege('anon', $1::text, 'SELECT') as visitor,
             has_any_column_privilege('authenticated', $1::text, 'SELECT') as member
    `, ["public." + table]);
    assert.deepEqual(result.rows, [{ visitor: false, member: true }], table + " grants");
  }
  console.log("PASS DB-08 no visitor SELECT grants on any column of four private tables");

  const functions = await db.query(`
    select p.proname as name, p.proconfig as settings,
           has_function_privilege('anon', p.oid, 'EXECUTE') as visitor,
           has_function_privilege('authenticated', p.oid, 'EXECUTE') as member
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
    order by p.proname
  `);
  const expected = [
    ["attendance_total", true, true], ["delete_my_account", false, true],
    ["handle_new_user", false, false], ["night_crowd", true, true],
    ["organiser_public_name", true, true],
  ];
  assert.deepEqual(functions.rows.map(f => [f.name, f.visitor, f.member]), expected);
  for (const fn of functions.rows) {
    assert.ok(fn.settings?.includes('search_path=""'), fn.name + " must pin an empty search path");
  }
  console.log("PASS DB-13 configuration only: five definer functions match caller and search path rules");

  const bucket = await db.query(`
    select file_size_limit::integer as bytes, allowed_mime_types as types
    from storage.buckets where id = 'night-images'
  `);
  assert.deepEqual(bucket.rows, [{bytes: 5242880, types: ["image/jpeg", "image/png", "image/webp"]}]);
  const policies = await db.query(`
    select cmd, roles::text as roles from pg_policies
    where schemaname = 'storage' and tablename = 'objects' order by cmd
  `);
  assert.deepEqual(policies.rows, ["DELETE","INSERT","SELECT","UPDATE"].map(cmd => ({
    cmd, roles: "{authenticated}",
  })));
  console.log("PASS ST-03/ST-04 configuration only: authenticated policy roles and expected bucket limits");
}
