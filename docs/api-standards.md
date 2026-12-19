# API architecture standards (Dance Tonight)

Rules for every API route in the app and every call to an outside service. Written for Week 8 (19 Dec 2026). Status: **in use** from 19 Dec 2026 (`/api/ask`).
Each rule links to the decision behind it. "CI" means a GitHub check enforces the rule (see `docs/week-8/ci-gate-plan.md`).

## 1. Where API code lives
| # | Rule | Why | CI |
|---|---|---|---|
| S1 | Our own API routes live in `week-3-app/src/app/api/<name>/route.ts`. Names are short nouns (`/api/nights`, `/api/ask`) | One place to find and test them | — |
| S2 | **Each outside service has one client file** in `src/lib/<service>/`. For OpenRouter that's `src/lib/ai/openrouter.ts`. No other file contains that service's web address | If a provider changes, we edit one file | ✅ G2 |
| S3 | Calls to services that need a secret key run **only on the server** (route handlers). The browser talks only to our routes, Supabase (public key plus RLS) and the public map tiles | Keys and costs stay private | ✅ G1 |

## 2. Secrets
| # | Rule | Why | CI |
|---|---|---|---|
| S4 | Secret keys are server-only env variables, **never `NEXT_PUBLIC_`**. Names in `.env.example` have empty values | `NEXT_PUBLIC_` values are copied into the browser bundle | ✅ G1 |
| S5 | Real keys live only in `.env.local` (git-ignored) and Vercel (Sensitive). Barbara adds them herself | CLAUDE.md "Secrets" | ✅ G9 |
| S6 | Keys are never logged, returned in errors or sent to the browser | OWASP LLM02 | ✅ G9 |

## 3. Who may call
| # | Rule | Why | CI |
|---|---|---|---|
| S7 | Routes that cost money or use a shared limit require a logged-in user. They check `Authorization: Bearer <Supabase access token>` with `auth.getUser` and return 401 otherwise | ADR 0006 | ✅ G4 |
| S8 | Routes that cost money have a per-user daily limit stored in Supabase, and return 429 with a plain message when it's reached | ADR 0006, OWASP LLM10 | ✅ G7 |

## 4. What goes in and out
| # | Rule | Why | CI |
|---|---|---|---|
| S9 | Every request body is checked against a fixed shape: allowed fields, types and max lengths (`/api/ask`: one `text` field, 1–300 characters). Anything else gets 400 | Stops oversized or odd input | ✅ G6 |
| S10 | **Every reply from an outside service is checked too.** AI tool inputs must match the `search_nights` schema. Night IDs must come from our own search. Anything else is dropped | ADR 0005, OWASP LLM05 | ✅ G5 |
| S11 | Send the least data possible. For the AI: the sentence, today's date, the city list. No name, email, user ID or profile | ADR 0006, UK GDPR data minimisation | ✅ G5 |
| S12 | AI or outside text is shown as **plain text**, never as HTML | Stops injected scripts (XSS) | ✅ G5 |

## 5. Failure and speed
| # | Rule | Why | CI |
|---|---|---|---|
| S13 | Every outside call has a timeout (`AbortSignal.timeout`). Feed: 6.5 s, as now. AI: 25 s in total (measured 6–17 s on free models) | A slow service must not freeze the page | ✅ G6 |
| S14 | If a model fails fast (busy, over limit, down), try the next of the 6 free models in order, stopping at the 25-second limit. If OpenRouter says the app's free daily allowance is used up, stop at once. Never retry the same model, and never loop | Free models are often busy; protects the 50-a-day limit | ✅ G6 |
| S15 | Errors use one JSON shape: `{ "error": "<code>", "message": "<plain words>" }` with 400, 401, 429, 502 or 503. Never pass on the provider's error text | No leaks, and clear messages for dancers | ✅ G6 |
| S16 | When the AI fails, the screen falls back to the normal filters | ADR 0005 | — |

## 6. Models and caching
| # | Rule | Why | CI |
|---|---|---|---|
| S17 | AI models come only from the allowed list in `src/lib/ai/models.ts`, and **every ID ends in `:free`** | ADR 0004 | ✅ G3 |
| S18 | Per-user or AI responses send `Cache-Control: no-store`. Only the shared public feed may be cached (as now) | One person's answer must not be served to another | ✅ G6 |

## 7. Tests
| # | Rule | Why | CI |
|---|---|---|---|
| S19 | CI never calls a real outside service and has no real keys. Tests replace `fetch` with a fake | Free limits, no secrets in CI | ✅ G10 |
| S20 | Each new route has tests for: no login (401), bad input (400), over the limit (429), a provider error (502 or 503) and the normal answer (200) | Week 5 rule: never regress | ✅ G4–G7 |
