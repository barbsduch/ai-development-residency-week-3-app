# Week 5: manual test case scenarios

Two test cases, run by hand on the live app, https://dance-tonight.vercel.app.
They follow the Tech Fleet [Test Case Scenario Template](https://app.notion.com/p/Test-Case-Scenario-Template-4141a3bddce58059bd39cc145633f008).
The use case scenarios come from the Week 2 [Epics and Features](https://app.notion.com/p/4332851d58728149922cdb68b6a5df79) page.

---

## Test case 1: a guest saves a night, logs in, and finds it under My nights

### Use case scenario being tested
Epic 1, feature 1.3 (log in) together with Save from Epic 3: "Given a confirmed account, when I log in, then I go to my home". A night saved before logging in must not be lost.

### Test case scenario being tested
Given I'm a guest (not logged in), when I select Save on a night and then log in, then the same night shows under My nights.

### Pre-conditions of the whole test case scenario
1. Logged out of Dance Tonight in this browser.
2. A confirmed demo dancer account, for example `dancer.edinburgh@demo.example.com`, and its password. Barbara types the password herself.
3. Edinburgh has demo nights for the coming days.
4. Before you start, note which nights are already in that account's My nights.

### Steps to complete the whole test case scenario
1. Open https://dance-tonight.vercel.app.
2. Under "Dance nights in", choose **Edinburgh**.
3. Choose a night that is not already in My nights. Write down its name. Select its heart (**Save**) button.
4. A box opens: "Join to save this night". Select **Log in** and log in with the demo dancer email and password.
5. After logging in, open **My nights** at the top of the page, then the **Saved** tab.

### Expected results of the whole test case scenario
1. After step 3, a box says "Join to save this night" and "Log in or join and we'll save this event for you."
2. After step 4, you're logged in and a message says "Saved · {night name}" with a My nights link.
3. In step 5, the night from step 3 shows under My nights, once (not twice).
4. Nothing else in My nights has changed.

### Actual results
Run by: Barbara · Date: 18 Dec 2026, 01:26 GMT · Browser: Chrome · Account: demo dancer (Edinburgh)

| Step | What did you do? | What should happen? | What actually did happen? | Notes |
|---|---|---|---|---|
| 1–3 | Logged out, chose Edinburgh, selected Save on "Salsa on Vinyl" | Box: "Join to save this night" | The box appeared | Pass |
| 4 | Selected Log in and logged in as the demo dancer | Message "Saved · Salsa on Vinyl" | The message appeared | Pass. The message disappears quickly |
| 5 | Opened My nights → Saved | "Salsa on Vinyl" shows once | Shown once, under Saved (5) | Pass. Repeated the test: still saved once |

Result: **Pass**

![My nights, Saved tab, showing Salsa on Vinyl](test-case-1-my-nights.webp)

Note for later: the "Saved" message disappears quickly. Barbara to decide if it should stay longer (WCAG 2.2: give people enough time to read).

---

## Test case 2: a dancer finds a bachata night for beginners tonight and checks if it's for them

### Use case scenario being tested
Epic 3: 3.1 "See tonight's nights", 3.2 "Filter by dance and level", 3.3 "Open a night and see the basics", 3.5 "See if a night is confirmed today".

### Test case scenario being tested
Given it's the evening and I'm in Edinburgh, when I choose Tonight, Bachata and "New to it", then I see only matching nights. When I open one, I see the price, time, venue, how to pay and its status in words.

### Pre-conditions of the whole test case scenario
1. The live app is up and Edinburgh has demo nights tonight.
2. Logged in or logged out: either works for this test.

### Steps to complete the whole test case scenario
1. Open https://dance-tonight.vercel.app and choose **Edinburgh**.
2. Select **Tonight**.
3. Open **Filters**, tick **Bachata**, choose level **New to it**, and select **Show nights**.
4. Open the night in the list.
5. Read "The basics", then select **Show all** under "Good to know".
6. Go back to the list with Tonight only (no filters) and find a cancelled night.

### Expected results of the whole test case scenario
1. Step 3: only bachata nights for "New to it" stay in the list.
2. Step 4: the night shows its status in words (for example "Confirmed today" or "Not confirmed yet"), not colour alone.
3. Step 5: price, start and end time, venue, and how to pay are all shown. Anything missing reads "Not listed", never a blank.
4. Step 6: a cancelled night says "Cancelled" and is not shown as confirmed.

### Actual results
Run by: Claude (in the browser, with Barbara's go-ahead) · Date: 18 Dec 2026, about 01:00 UK time · Browser: Claude desktop app browser, 1024 × 768

| Step | What did you do? | What should happen? | What actually did happen? | Notes |
|---|---|---|---|---|
| 1–2 | Chose Edinburgh, then Tonight | Tonight's Edinburgh nights | 8 nights listed | Pass |
| 3 | Filters: Bachata + New to it | Only matching nights | 1 night: "Bachata y Son", Salsa, Bachata · New to it | Pass |
| 4 | Opened Bachata y Son | Status in words | "Not confirmed yet" in words, with an icon | Pass. Organiser hadn't confirmed yet |
| 5 | Read The basics, then Show all 7 | Price, time, venue, how to pay | £12 · Tonight 8pm to 11:15pm · Old Town Vault, Cowgate · Payment: Card only | Pass |
| 6 | Tonight list, no filters | Cancelled night says so | "Latin Mix Party": "Cancelled", level "Not listed" | Pass |

Result: **Pass**

Note: the PRD (product requirements document) says "Not confirmed recently". The app says "Not confirmed yet". Same meaning, different words. Barbara to decide whether to change it.
