# PRD v1.1: Dance Tonight web app, MVP slice 1

**PRD** = product requirements document. This page is the single source of truth for slice 1. The design, database and code agents build only what is written here.

| | |
|---|---|
| Status | **v1.1 approved** by Barbara, 9 Dec 2026 (v1 approved earlier the same day). Decisions are in section 12. Changes need a new version |
| Version | v1.1 · 9 Dec 2026. Changes from v1: D17 to D19 (email links, sign-in limits, wrong account type) |
| Notion | [PRD v1 in 03 · Product (PRD)](https://app.notion.com/p/4312851d587281a8837ac75e4060d1d6) |
| Owner | Barbara (product owner, designer) |
| Slice 1 scope | Sitemap of the whole app · sign up with 2 account types (Dancer, Organiser) · onboarding for each · home page for each |
| Platform | Web app, responsive (phone, tablet, laptop). Not a mobile app |
| Built from | `research-paper/define-phase.md` (v2, 8 Dec) · `research-paper/survey-synthesis.md` (104 dancers, 8 hosts) · `design/v4-data-list.md` · Notion 01 Strategy, 03 Product, 08 Course Deliverables (W2, W4, W5 rows) |
| Wireframes | [v3/v4 wireframes](https://claude.ai/artifact/6g7vKh6Hcqf28BJbCEuCMK): ideas only, not scope |

**Labels:** **[Decided]** = Barbara chose it before this PRD. **[Proposal]** = suggested by Claude, approved with v1 on 9 Dec 2026. **[Course]** = the course requires it. **[D#]** = decision number # in section 12.

---

## 1. Problem and goal

Dancers who want to try a new Afro-Latin night, style, level or city can't easily tell if a night is still on or if it suits them. The info sits in WhatsApp groups and social posts that go out of date and leave out details (survey: "Is it for me?" 29/104, basics missing 21/104, old or unconfirmed info 15/104). Organisers (hosts) don't want another tool (5/8). **The goal of slice 1** is the foundation every later feature needs: people can create the right kind of account, tell us the few things we need, and land on a home page built for them, securely and accessibly. Slice 1 also meets the course rules for user accounts and secured user data (W2, W4).

## 2. Users

| Account type | Who they are | What slice 1 gives them | Evidence |
|---|---|---|---|
| **Dancer** | Someone who goes to classes and socials. Main persona: Amina, a dancer trying a night, style, level or city they don't know | Account, short onboarding (styles, level, city), dancer home | Survey N=104, define-phase persona |
| **Organiser** | Someone who runs or promotes nights: host, teacher, DJ or promoter | Account, short onboarding (public name, what they do, city, link), organiser home | Survey N=8, low confidence. 5/8 want no extra work |
| Visitor (no account) | Anyone on the site who hasn't signed in | Landing page, sign up, log in, privacy notice | Define-phase bet 5: pages should work without signing in |
| Admin | Barbara, running the app | **Not in slice 1 UI.** Uses the Supabase dashboard [D7] | |

## 3. Scope

### In slice 1

1. Landing page (signed out)
2. Sign up: choose Dancer or Organiser, then email and password
3. Email confirmation [D5]
4. Log in, log out, forgot password, reset password
5. Dancer onboarding (3 short steps, can skip)
6. Organiser onboarding (4 short steps)
7. Dancer home
8. Organiser home
9. Account page: see email and account type, change password, log out, delete account [D8]
10. Privacy notice page [Course: secure user data; UK GDPR]

### Non-goals (not in slice 1, listed as "Later")

Browsing or searching nights · night details · posting a night (paste a link or start from scratch) · daily "Is it on tonight?" confirm · status badges ("Confirmed today") · map · saving nights, "I'm going", following organisers · updates and notifications · reviews · questions to organisers · break notices · compare nights · AI post helper · AI "Ask about nights" · admin screens · sign in with Google or Apple · native mobile app · payments or tickets · festivals.

No extra features may be added to slice 1 without a new PRD version.

---

## 4. Sitemap

`[S1]` = built in slice 1. `[Later]` = shown so the structure is clear, not built now.

```
Dance Tonight (web)
├── Public (no account needed)
│   ├── Landing  /                                   [S1]
│   ├── Sign up  /signup  (choose Dancer or Organiser) [S1]
│   │   ├── Sign up as a dancer  /signup/dancer       [S1]
│   │   └── Sign up as an organiser  /signup/organiser [S1]
│   ├── Check your email  /check-email               [S1] [D5]
│   ├── Log in  /login                               [S1]
│   ├── Forgot password  /forgot-password            [S1]
│   ├── Set a new password  /reset-password          [S1]
│   ├── Privacy notice  /privacy                     [S1]
│   ├── Terms of use  /terms                         [Later, D9]
│   ├── Nights (list, filters, "Tonight", "This weekend")  [Later]
│   ├── Night details                                [Later]
│   └── Organiser public page                        [Later]
├── Dancer (signed in)
│   ├── Onboarding  /welcome/dancer  (3 steps)       [S1]
│   ├── Home  /home                                  [S1]
│   ├── Account  /account                            [S1]
│   ├── Edit my dance preferences                    [S1, part of Account]
│   ├── My nights (saved, going)                     [Later]
│   ├── Updates                                      [Later]
│   └── Reviews, questions                           [Later]
├── Organiser (signed in)
│   ├── Onboarding  /welcome/organiser  (4 steps)    [S1]
│   ├── Home  /home                                  [S1]
│   ├── Account  /account                            [S1]
│   ├── Edit organiser profile                       [S1, part of Account]
│   ├── Post a night (paste link / from scratch)     [Later]
│   ├── My nights, daily confirm, breaks             [Later]
│   └── Answer questions                             [Later]
└── Admin                                            [Later]
```

`/home` shows the dancer home or the organiser home based on account type. Each type has one URL to remember.

---

## 5. User flows

### 5.1 Sign up (both types)

| # | Step | Screen |
|---|---|---|
| 1 | Visitor opens the landing page and selects "Sign up" | Landing |
| 2 | Chooses "I dance" or "I run or promote nights" | Sign up: choose type |
| 3 | Enters email and password. Ticks "I'm 18 or over" [D6] and confirms they've read the privacy notice (link) | Sign up form |
| 4 | Selects "Create account" | Sign up form, loading |
| 5 | Sees "Check your email" with the address they used [D5] | Check your email |
| 6 | Opens the link in the email | (email) |
| 7 | Lands on step 1 of onboarding for their type, signed in | Onboarding |

**Alternate and error paths:** email already has an account → message + link to log in · weak password → inline error · no connection → retry · link expired → "Send a new link" · chose the wrong type → "Back" on the form returns to step 2 before the account exists.

### 5.2 Dancer onboarding

| # | Step | Required? |
|---|---|---|
| 1 | "Which dances do you do?" Pick any: salsa, bachata, kizomba, merengue, cha-cha, reggaeton, Afro-Cuban rumba, other [D3] | No |
| 2 | "What's your level?" One of: new to it, beginner, improver, intermediate, advanced | No |
| 3 | "Where do you dance?" Edinburgh, Glasgow, Manchester or Other [D2] | No |
| 4 | Lands on dancer home | |

Each step has "Back", "Next" and "Skip for now". "Skip for now" on any step goes straight to home. Progress shows "Step 1 of 3".

### 5.3 Organiser onboarding

| # | Step | Required? |
|---|---|---|
| 1 | "What name do dancers know you by?" (person, school or night name) | **Yes** (v4 data list: name required) |
| 2 | "What do you do?" Pick any: host, teacher, DJ, promoter | Yes, at least 1 |
| 3 | "Which city are your nights in?" Edinburgh, Glasgow, Manchester or Other [D2] | Yes |
| 4 | "Where do you post now?" Instagram, Facebook or website link | No |
| 5 | Lands on organiser home | |

"Back" and "Next" on each step. Organisers can't skip steps 1 to 3, because later features (posting a night) need them [D4]. If they leave mid-way, they return to the first unfinished step next time they log in.

### 5.4 Log in, log out, reset password

| Flow | Steps |
|---|---|
| Log in | Log in page → email + password → "Log in" → `/home` (or the first unfinished onboarding step) |
| Log out | Account menu → "Log out" → landing page with toast "You're logged out" |
| Forgot password | Log in → "Forgot password?" → email → "Send reset link" → same message whether or not the email has an account → email link → "Set a new password" → logged in → `/home` |

### 5.5 Home

| Dancer home | Organiser home |
|---|---|
| Greeting. "Your dance preferences" summary (styles, level, city) with "Edit". If skipped: prompt to add them. A clear note that browsing nights comes next [D1] | Greeting with their public name. "Your organiser profile" summary with "Edit". A clear note that posting nights comes next, and what it will ask (one link, one tap a day) [D1] |

---

## 6. Functional requirements and acceptance criteria

Each requirement has an ID used in the traceability table (section 11). Copy in quotes is the proposed final text; the design agent may adjust length but not meaning.

### FR-1 Landing page

As a visitor who isn't in the right WhatsApp groups, I want to see what Dance Tonight is and how to join, so that I can decide if it's worth an account.

1. Given I'm signed out, when I open `/`, then I see the headline "Know it's on. Know it's for you.", one sentence on what the app does, a "Sign up" button and a "Log in" link.
2. Given I'm signed in, when I open `/`, then I go to `/home`.
3. Given any screen width from 320 px, when the page loads, then nothing scrolls sideways and both actions are visible without scrolling on a 375 × 667 screen.

### FR-2 Choose account type

As a visitor, I want to say whether I dance or run nights, so that I get the setup that fits me.

1. Given I'm on `/signup`, then I see two options: "I dance" (helper: "Find nights that suit you") and "I run or promote nights" (helper: "Host, teacher, DJ or promoter").
2. When I select one, then I go to the matching sign-up form, and the form title says which type I chose ("Sign up as a dancer" / "Sign up as an organiser").
3. Given I'm on a sign-up form, when I select "Back", then I return to the type choice with nothing saved.
4. The two options are real buttons or radio inputs, reachable by keyboard, with the type stated in text (not only an icon).

### FR-3 Create account

As a dancer or organiser, I want to create an account with my email and a password, so that my preferences are saved and only I can change them.

1. Given valid email, password (8 or more characters), 18+ box ticked [D6] and privacy box ticked, when I select "Create account", then an account is created with my chosen type and I see "Check your email" [D5].
2. Given the email already has an account, when I submit, then I see "This email already has an account. Log in or reset your password." with both as links. (Accepted risk: this tells someone an email is registered [D10].)
3. Given a password under 8 characters, when I leave the field or submit, then I see "Use at least 8 characters." under the field.
4. Given an email without "@" and a domain, then I see "Enter an email like name@example.com."
5. Given a box isn't ticked, then I see "Tick this box to continue." next to it.
6. While the account is being created, the button reads "Creating account…", is disabled, and a second click does nothing.
7. Given the network fails, then I see "Couldn't create your account. Check your connection and try again." and what I typed stays in the form (except the password).
8. Password managers can fill and save the password. Paste works in every field. A "Show password" toggle is available.

### FR-4 Confirm email (required, D5)

1. Given I've just signed up, then "Check your email" shows "We sent a link to {email}. Open it to finish signing up." and a "Send it again" button.
2. When I select "Send it again", then a new email is sent and I see "Link sent." The button can't be used again for 60 seconds, and says so.
3. Given the link is older than 1 hour or already used, when I open it, then I see "This link has expired. Send a new one." with a button.
4. Given a valid link, when I open it, then I'm signed in and taken to onboarding step 1 for my type.

### FR-5 Log in

1. Given a confirmed account, when I enter the right email and password and select "Log in", then I go to `/home`, or to my first unfinished onboarding step.
2. Given a wrong email or password, then I see "Email or password is wrong. Try again or reset your password." It doesn't say which one was wrong.
3. Blocking one email after 5 failed tries in 15 minutes is Later (needs a paid Supabase plan). For slice 1, Supabase's built-in limits per IP address (the device's internet address) apply. When they block someone, show "Too many tries. Wait a few minutes or reset your password." [D18]
4. Given an unconfirmed email, then I see "Confirm your email first. Check your inbox or send a new link." with a button.
5. While logging in, the button reads "Logging in…" and is disabled.

### FR-6 Log out

1. Given I'm signed in, when I select "Log out" in the account menu, then my session ends on this device, I land on `/`, and a toast says "You're logged out."
2. After logging out, pressing the browser back button doesn't show signed-in pages.

### FR-7 Forgot and reset password

1. Given I enter any email and select "Send reset link", then I always see "If there's an account for {email}, we've sent a reset link." (no account check is revealed).
2. Given a valid reset link, when I set a new password of 8 or more characters, then I'm signed in, taken to `/home`, and see "Password changed."
3. Given an expired or used link, then I see "This link has expired. Ask for a new one." with a link to Forgot password.

### FR-8 Dancer onboarding

As a dancer trying something new, I want to tell the app my dances, level and city in under a minute, so that later it can show nights that suit me.

1. Given I'm a newly confirmed dancer, then I see "Step 1 of 3: Which dances do you do?" with the style options as checkboxes.
2. When I select "Next", then my answer is saved before the next step shows. When I select "Back", my earlier answers are still there.
3. When I select "Skip for now" on any step, then I go to dancer home and the skipped answers stay empty.
4. Given saving fails, then I see "Couldn't save. Try again." and stay on the step with my choices kept.
5. Every step works with keyboard only, has a visible label for each group, and announces "Step 2 of 3" to screen readers.
6. Analytics: `onboarding_step_completed {type: dancer, step}`, `onboarding_skipped {type: dancer, step}`, `onboarding_completed {type: dancer}`.

### FR-9 Organiser onboarding

As an organiser with little time, I want to set up my public organiser name, what I do and my city in a few taps, so that I'm ready to post nights when that arrives.

1. Given I'm a newly confirmed organiser, then I see "Step 1 of 4: What name do dancers know you by?" with helper "Your name, your school or your night. Dancers will see this."
2. Given step 1 is empty, when I select "Next", then I see "Add the name dancers know you by." Given step 2 has nothing ticked, then "Pick at least one."
3. Given step 4 has a link that isn't a web address, then "Enter a link like instagram.com/yourname." Step 4 can be left empty.
4. Given I close the browser after step 2, when I next log in, then I return to step 3 with steps 1 and 2 saved.
5. Same save, error, keyboard and screen-reader rules as FR-8 (criteria 2, 4, 5).
6. Analytics: as FR-8 with `type: organiser`.

### FR-10 Dancer home

As a signed-in dancer, I want a home page that shows what I've told the app, so that I know my setup worked and what's coming next.

1. Given onboarding is done, then I see the heading "Welcome to Dance Tonight" (no name: dancers aren't asked for one, D11) and "Your dance preferences": styles, level and city, with "Edit preferences".
2. Empty: given I skipped everything, then I see "Tell us what you dance" and "Add your preferences" instead of the summary.
3. Partial: given I skipped some steps, each empty item shows "Not added" with the edit link.
4. Coming next: a panel says "Browsing nights is coming soon." No sample or example nights [D1].
5. Loading: while data loads, a skeleton shows the same layout; no blank screen. If loading takes over 10 seconds or fails: "Couldn't load your home page. Try again." with a button.
6. Given I'm an organiser, when I open `/home`, I never see the dancer home.

### FR-11 Organiser home

As a signed-in organiser, I want a home page that shows my organiser profile and what comes next, so that I trust the app is worth the little time I give it.

1. Given onboarding is done, then I see "Hi {organiser name}" and "Your organiser profile": name, what you do, city, link ("Not added" if empty), with "Edit profile".
2. Coming next: a panel says "Posting nights is coming soon. You'll paste a link to a post you've already made, then confirm with one tap on the day." No sample nights [D1].
3. Given onboarding isn't finished, when I open `/home`, then I'm sent to the first unfinished step.
4. Loading and error states as FR-10 (criterion 5).
5. Given I'm a dancer, I never see the organiser home.

### FR-12 Account page

1. Signed-in users see their email, account type ("Dancer" or "Organiser"), "Change password", "Edit preferences" or "Edit profile", "Log out", and "Delete account" [D8].
2. Changing the account type isn't possible in slice 1. The page says "Need a different account type? Delete this account, then sign up again with the right one." [D19]
3. Delete account [D8]: dialog title "Delete your account?", body "Your account and everything you've told us will be deleted. You can't undo this.", buttons "Delete account" (danger) and "Cancel" (default focus). After deleting: landing page with toast "Your account is deleted."

### FR-13 Privacy notice

1. `/privacy` explains in plain words: what we collect (section 7), why, how long we keep it, that we never store location, who processes it (Supabase, Vercel), and how to delete your account or ask a question.
2. It's linked from the sign-up form and the footer of every page.
3. Wording is a draft for Barbara; it isn't legal advice.

### Permissions (what each type can and can't do)

| Action | Visitor | Dancer | Organiser | Denied experience |
|---|---|---|---|---|
| See landing, privacy, log in, sign up | Yes | Redirected to `/home` from landing | Redirected to `/home` from landing | |
| See dancer home and dancer onboarding | No | Own only | No | Visitor → `/login`, then back to the page after logging in. Organiser → their own `/home` |
| See organiser home and organiser onboarding | No | No | Own only | Visitor → `/login`. Dancer → their own `/home` |
| Read or edit dance preferences | No | Own only | No | Blocked by the database too, not just the screen |
| Read or edit organiser profile | No | No | Own only | Same. (Later the public name becomes visible to everyone) |
| See another user's email or data | No | No | No | Never possible, enforced in the database |
| Change account type | No | No (delete and sign up again, D19) | No | Text on the account page |
| Admin actions | No | No | No | Barbara uses the Supabase dashboard [D7] |

---

## 7. Data the screens need

A list of fields, not a database design. The database agent decides tables and types. **Store the least personal data** (v4 data list rule).

| Group | Field | Who enters it | Shown where | Required? | Notes |
|---|---|---|---|---|---|
| Account | Email | Dancer or organiser | Account page only. Never shown to others | Yes | Used to log in |
| Account | Password | Dancer or organiser | Never | Yes | Handled by the sign-in service, never stored by us in plain text |
| Account | Account type (dancer / organiser) | Chosen at sign-up | Account page, decides which home | Yes | Can't be changed by the user in slice 1 |
| Account | Email confirmed (yes/no, when) | The system | Not shown | Set by system | [D5] |
| Account | Confirmed 18 or over (yes, when) | User ticks box | Not shown | Yes | [D6] |
| Account | Read privacy notice (yes, when, which version) | User ticks box | Not shown | Yes | Proof for GDPR |
| Account | Created date | The system | Not shown | Set by system | |
| Account | Onboarding status (not started / step N / done / skipped) | The system | Decides where login lands | Set by system | |
| Dancer | Styles (list) | Dancer | Dancer home, account | No | Never shown to others |
| Dancer | Level (one) | Dancer | Dancer home, account | No | Never shown to others |
| Dancer | City | Dancer | Dancer home, account | No | [D2] |
| Organiser | Public name | Organiser | Organiser home. Later: public pages | Yes | |
| Organiser | What they do (host, teacher, DJ, promoter) | Organiser | Organiser home | Yes, 1 or more | |
| Organiser | City | Organiser | Organiser home | Yes | [D2] |
| Organiser | Public link (Instagram, Facebook, website) | Organiser | Organiser home. Later: public pages | No | |

**Never collected in slice 1:** location, phone number, real name or display name (D11), date of birth, payment details, lead/follow role.

**Fields that later slices will need (not built now, listed so the database agent can leave room):** nights, night dates, status and confirmation time, breaks, saved nights, going counts, follows, reviews, questions and answers, updates, notification settings. Source: `design/v4-data-list.md`.

---

## 8. Auth needs

**Auth** = authentication (proving who you are) and authorisation (what you're allowed to do).

| Need | Requirement |
|---|---|
| Sign up | Email + password. Account type saved at sign-up [Course: user accounts] |
| Email confirmation | Required for both types before using the app. Link valid 1 hour [D5, D17] |
| Log in | Email + password. Session lasts until log out. Ending sessions after 30 days of no use is Later (needs a paid Supabase plan) [D18] |
| Log out | Ends the session on this device |
| Password reset | By email link, valid 1 hour, single use |
| Role | One role per account: `dancer` or `organiser`. Stored on the server; the browser can't change it [D16] |
| Access control | Every table with user data has database rules so each person can only read and change their own rows (Supabase row level security) [Course: securing user data] |
| Password rules | At least 8 characters, no other composition rules, allow paste and password managers (WCAG 2.2 criterion 3.3.8, accessible authentication) |
| Brute force | Slice 1: Supabase built-in per-IP limits. Per-email limit is Later [D18] |
| Social sign-in (Google, Apple) | Later |

---

## 9. Non-functional requirements

### Accessibility: WCAG 2.2 AA (Web Content Accessibility Guidelines)

- Every screen works with keyboard only, in a logical order, with a visible focus outline that isn't hidden by sticky headers (2.4.11).
- Text contrast at least 4.5:1; buttons, inputs and focus outlines at least 3:1.
- Click and tap targets at least 24 × 24 px (2.5.8); the design aims for 44 × 44 px.
- Every input has a visible label (not just placeholder text). Errors are in text, next to the field, linked to it for screen readers, and announced.
- Login allows paste and password managers; no puzzles or memory tests (3.3.8).
- Onboarding never asks for the same thing twice (3.3.7, redundant entry).
- Status never shown by colour alone.
- Page language set to English; each page has a unique title ("Log in · Dance Tonight").
- Works at 200% zoom and at 320 px wide without sideways scrolling (1.4.10).
- Respects "reduce motion" settings.
- Check: automated scan (axe or Lighthouse) with 0 serious issues, plus a manual keyboard and screen-reader pass (VoiceOver) on every slice 1 screen.

### Privacy: UK GDPR basics

- Collect only the fields in section 7. No location, no tracking cookies.
- Legal basis: needed to provide the account (contract). Analytics with Vercel Analytics: no personal data, no cookies, so no cookie banner is needed [D13].
- Privacy notice live before the first real sign-up (FR-13).
- Users can delete their account and all their data [D8]. Otherwise we delete accounts after 24 months of no use [Proposal].
- Data stored in an EU or UK region of Supabase [Proposal].
- No user data in URLs, logs or analytics events.
- Minimum age 18 [D6].

### Security

- HTTPS only. Secrets (keys) never in the browser code or the repo.
- Row level security on every table (section 8).
- Course W6 will run a penetration test on this app, so slice 1 must pass a basic check: no user can read another user's data by changing a URL or a request.

### Performance

- Pages load fast on a mid-range phone on 4G: Largest Contentful Paint (main content visible) under 2.5 seconds; Lighthouse performance score 90 or more on landing, log in and home.
- Any action that takes over 300 ms shows a loading state.

### Responsive and browsers

- Layouts checked at 320, 768 and 1280 px.
- Latest 2 versions of Chrome, Safari (including iPhone), Firefox and Edge.

### Stack [Course]

GitHub (public repo `dance-tonight`, D15) · Vercel (hosting) · Supabase (database and auth) · Material UI (MUI, the component library) · built with Claude Code. Cloudflare and OpenRouter aren't needed for slice 1.

---

## 10. Success metrics

Slice 1 has no real users yet, so there's no baseline. Targets approved by Barbara [D14].

| Metric | How we measure | Target |
|---|---|---|
| Sign-up completion | Started sign-up → confirmed email | 80% or more of test sign-ups |
| Onboarding completion | Confirmed → reached home (dancer: done or skipped; organiser: done) | 90% or more |
| Time to home | From "Sign up" to home | Under 3 minutes for both types |
| Accessibility | Automated scan + manual pass | 0 serious issues |
| Security | Try to read another user's data (2 test accounts per type) | 0 leaks |
| Quality | Every acceptance criterion in section 6 has a passing test (course W5) | 100% |

Analytics events (no personal data): `signup_started {type}`, `signup_completed {type}`, `email_confirmed {type}`, `onboarding_step_completed {type, step}`, `onboarding_skipped {type, step}`, `onboarding_completed {type}`, `login_succeeded`, `login_failed`, `password_reset_requested`, `account_deleted {type}`.

---

## 11. Traceability: requirement → course deliverable

| Requirement | Course deliverable it satisfies | Source |
|---|---|---|
| This PRD (problem, scope, non-goals, sitemap) | W2: release vision and scope · every week's rule: "vision, scope and technical requirements in Notion" | 08 Course Deliverables, W2 row |
| Sections 5 and 6 (flows, stories, acceptance criteria) | W2: epics, features and tasks for MVP #1 · W2: backlog in the Notion Kanban (each FR becomes a ticket) | W2 row |
| FR-2 to FR-7, section 8 (accounts, roles, auth) | W2: build plan incl. "user accounts + securing user data" · W4: app built to spec | W2, W4 rows |
| Section 8 row level security, section 9 security | W2: securing user data · W6: penetration test (prepares for it) | W2, W6 rows |
| Section 7 (data list) | W4: database on Supabase + architecture diagram (database agent's input) | W4 row |
| Section 9 stack | W4: hosted on Vercel, UI in Material UI, Supabase · W2: public GitHub repo | W4, W2 rows |
| FR-8 to FR-11 (onboarding, homes) | W4: app built to spec with Claude Code | W4 row |
| Every FR has testable criteria; section 10 quality metric | W5: test suite, CI/CD regression checks · W5: vision, scope and technical requirements | W5 row |
| Section 9 accessibility and performance | W4 "how we go beyond": usability-tested MVP with a design system on MUI · Product HQ: enterprise lens | W4 row |
| One Kanban ticket per FR, kept in the right status | Rule for every week: Kanban ticket | 08 Course Deliverables, rules |
| Sitemap "Later" items | Future: W8 APIs (maps, calendar), W9 SEO (schema.org on night pages) | W8, W9 rows |

---

## 12. Decisions (9 Dec 2026)

All 16 questions from the draft were answered by Barbara on 9 Dec 2026. Open questions left for slice 1: none.

| # | Question | Decision |
|---|---|---|
| D1 | What the "coming next" panel on each home shows | An honest "coming soon" note only. No sample nights, no nights list in slice 1 |
| D2 | Cities people can pick | Edinburgh, Glasgow, Manchester, plus "Other" |
| D3 | Dance styles in the list | The 7 from the survey (salsa, bachata, kizomba, merengue, cha-cha, reggaeton, Afro-Cuban rumba) plus "Other". Sub-styles later |
| D4 | Can organisers skip onboarding? | No for steps 1 to 3 (name, what they do, city). Step 4 (link) is optional |
| D5 | Confirm email before using the app | Yes, both account types |
| D6 | Minimum age | 18 and over, tick box at sign-up |
| D7 | Admin in slice 1 | No admin screens. Barbara uses the Supabase dashboard |
| D8 | Delete account | Yes, self-serve on the account page |
| D9 | Terms of use page | Later |
| D10 | Email already has an account | Say so, with links to log in or reset password |
| D11 | Display name for dancers | Not collected |
| D12 | Support email | TBD. Placeholder text "Support email: TBD" until Barbara sets one |
| D13 | Analytics tool | Vercel Analytics (no cookies, no personal data) |
| D14 | Success targets in section 10 | Accepted as written |
| D15 | Repo name | Keep `dance-tonight`. Link it in the course submission and explain why it differs from the course's suggested name |
| D16 | One account, both types | No. One type per account in slice 1. "Also a dancer" comes later |

**Added in v1.1 (9 Dec 2026, approved by Barbara in the database and sign-in session):**

| # | Question | Decision |
|---|---|---|
| D17 | How long email links last | All email links (confirm email, reset password) expire after 1 hour |
| D18 | Sign-in limits | Use Supabase free-plan defaults in slice 1: built-in per-IP limits. Per-email blocking (5 tries in 15 minutes) and ending sessions after 30 days of no use are Later, because they need a paid plan |
| D19 | Wrong account type | The user deletes the account and signs up again with the right type |

## 13. Definition of ready and done (for each FR ticket)

**Ready:** acceptance criteria agreed · copy final or flagged · no open questions blocking · design for every state (default, loading, empty, error) drawn.

**Done:** all acceptance criteria pass in tests · keyboard and screen-reader check passed · checked at 320, 768 and 1280 px · analytics events fire · deployed to Vercel preview · Barbara signed off · Kanban ticket moved to Done.
