import { registerHooks } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});
const { QUIZ, STYLE_BLURB, quizResult } = await import("@/lib/quiz");

test("quiz picks the obvious style and always has a description", () => {
  assert.equal(quizResult([2, 2, 0, 2, 2]), "kizomba");
  assert.equal(quizResult([1, 1, 0, 2, 0]), "bachata");
  assert.equal(quizResult([0, 0, 1, 0, 2]), "salsa");
  // Every possible path gives a style with a blurb.
  const walk = (picks) => picks.length === QUIZ.length
    ? assert.ok(STYLE_BLURB[quizResult(picks)])
    : QUIZ[picks.length].answers.forEach((_, i) => walk([...picks, i]));
  walk([]);
});
