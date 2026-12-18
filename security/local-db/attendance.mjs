// Fixture-only regression checks. The caller owns the in-memory database.
import assert from "node:assert/strict";

export async function checkAttendance(db) {
  await db.exec("begin");
  try {
    const { rows: [event] } = await db.query(
      "select id from public.nights where published and status = 'on' and ends_at > now()"
    );
    // A third synthetic dancer provides a positive control for the privacy threshold.
    await db.exec(`
      insert into auth.users(id, raw_user_meta_data)
      values (gen_random_uuid(), '{"account_type":"dancer","confirmed_18_plus":true,"privacy_version":"2026-12-v1"}');
      update public.dancer_preferences set dance_role = 'lead';
    `);
    const { rows: dancers } = await db.query("select user_id from public.dancer_preferences");
    assert.equal(dancers.length, 3);
    for (let n = 0; n <= 3; n++) {
      if (n) {
        const params = [dancers[n - 1].user_id, event.id];
        const insert = `insert into public.night_plans(user_id, night_id, kind, solo)
          values ($1, $2, 'going', true)`;
        await db.query(insert, params);
        // A repeated save must be rejected by the unique key, not an unrelated error.
        await db.exec("savepoint repeated_save");
        await assert.rejects(db.query(insert, params), { code: "23505" });
        await db.exec("rollback to repeated_save; release repeated_save");
      }
      const total = await db.query("select public.attendance_total($1) as count", [event.id]);
      assert.equal(total.rows[0].count, n);
      for (const role of ["anon", "authenticated"]) {
        await db.exec("set local role " + role);
        const crowd = await db.query("select * from public.night_crowd($1)", [event.id]);
        assert.deepEqual(crowd.rows, n < 3 ? [] : [
          { leads: 3, follows: 0, both_roles: 0, solo: 3 },
        ]);
        await db.exec("reset role");
      }
    }
    console.log("PASS DB-14 both database roles suppress 0–2 and return expected totals at 3");
    console.log("PASS DM-05 repeated records raise unique violations and do not change totals");
  } finally {
    await db.exec("rollback");
  }
  assert.equal((await db.query("select * from public.night_plans")).rows.length, 0);
}
