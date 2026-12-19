// Verify the product limits on a synthetic event. None of the edits persist.
import assert from "node:assert/strict";

export async function checkEventLimits(db) {
  await db.exec("begin");
  try {
    const { rows: [event] } = await db.query(
      "select id, starts_at from public.nights where status = 'on' and published"
    );
    const update = (end, pence, name, description) => db.query(
      "update public.nights set ends_at = $1, price_pence = $2, name = $3, description = $4 where id = $5 returning id",
      [new Date(event.starts_at.getTime() + end), pence, "N".repeat(name), "D".repeat(description), event.id]
    );
    // Accept a free night at the maximum documented text lengths.
    const valid = await update(3600000, 0, 120, 1000);
    assert.deepEqual(valid.rows, [{ id: event.id }]);
    for (const values of [
      [-60000, 0, 120, 1000], [0, 0, 120, 1000], [3600000, -1, 120, 1000],
      [3600000, 0, 121, 1000], [3600000, 0, 120, 1001],
    ]) {
      await db.exec("savepoint invalid_field");
      await assert.rejects(update(...values), { code: "23514" });
      await db.exec("rollback to invalid_field; release invalid_field");
    }
    console.log("PASS DM-06 event duration, price, name and description limits");
  } finally {
    await db.exec("rollback");
  }
}
