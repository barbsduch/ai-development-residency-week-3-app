// Week 5 CI check: "Accounts" scenarios from the Week 2 specs (Epic 1 and 2.3).
// Each test name is the Given / When / Then scenario it proves.
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./load.mjs";

const { emailError, passwordError, linkError, landingPathFor, safeNext } = await load("@/lib/helpers");

const account = (account_type, onboarding_status) => ({ profile: { id: "x", account_type, onboarding_status, onboarding_step: 0 } });

test("1.1 Given an email without @ and a domain, then I see 'Enter an email like name@example.com.'", () => {
  assert.equal(emailError("barbara"), "Enter an email like name@example.com.");
  assert.equal(emailError("barbara@example"), "Enter an email like name@example.com.");
  assert.equal(emailError("barbara@example.com"), null);
});

test("1.1 Given a password under 8 characters, then I see 'Use at least 8 characters.'", () => {
  assert.equal(passwordError("1234567"), "Use at least 8 characters.");
  assert.equal(passwordError("12345678"), null);
});

test("2.3 Given the organiser link isn't a web address, then I see 'Enter a link like instagram.com/yourname.' and the link can be left empty", () => {
  assert.equal(linkError("my insta"), "Enter a link like instagram.com/yourname.");
  assert.equal(linkError("instagram.com/yourname"), null);
  assert.equal(linkError(""), null);
});

test("1.3 Given a confirmed account, when I log in, then I go home, or to my first unfinished onboarding step", () => {
  assert.equal(landingPathFor(account("dancer", "done")), "/");
  assert.equal(landingPathFor(account("organiser", "skipped")), "/");
  assert.equal(landingPathFor(account("dancer", "not_started")), "/welcome/dancer");
  assert.equal(landingPathFor(account("organiser", "in_progress")), "/welcome/organiser");
});

test("1.3 Given I log in from a link, then I only go back to a page on Dance Tonight, never another site", () => {
  assert.equal(safeNext("/my-nights"), "/my-nights");
  assert.equal(safeNext("https://evil.example"), null);
  assert.equal(safeNext("//evil.example"), null);
});
