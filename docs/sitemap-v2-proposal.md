# Sitemap v2 (proposal, 14 Dec 2026, for Barbara's OK)

Feed-first: the home page is the nights feed. Built = ✅, new in this step = 🆕, later = ⏳.

```
Dance Tonight
├── Public (no account)
│   ├── Nights feed  /                      ✅ list + map + filters
│   ├── Night details  /nights/[id]         ✅
│   ├── For organisers  /organisers         🆕 short page: why post here, "Join as an organiser"
│   ├── Organiser public page               ⏳
│   ├── Join  /signup (+ /dancer, /organiser) ✅
│   ├── Log in, forgot / reset password     ✅
│   ├── Privacy notice  /privacy            ✅
│   └── Terms of use  /terms                ⏳
├── Dancer (logged in)
│   ├── My nights  /my-nights (saved + going) 🆕 replaces the old dancer /home
│   ├── Onboarding  /welcome/dancer         ✅
│   └── Account + preferences  /account     ✅
└── Organiser (logged in)
    ├── My nights  /my-nights (organiser home: profile + "posting coming soon") 🆕 replaces /home
    ├── Post a night                        ⏳
    ├── Onboarding  /welcome/organiser      ✅
    └── Account + profile  /account         ✅
```

## Nav bar (top, sticky)
| Who | Desktop | Phone |
|---|---|---|
| Visitor | Logo · Nights · For organisers · Log in · **Join** | Logo · **Join** · menu (☰) |
| Dancer | Logo · Nights · My nights · account menu | Logo · menu (☰) |
| Organiser | Logo · Nights · My nights · account menu | Logo · menu (☰) |

Current page is marked (underline + `aria-current`). Account menu: Account, Log out.

## Footer
- Left: Dance Tonight + one line ("Afro-Latin dance nights that are really on.")
- Links: Nights · For organisers · Privacy notice · (Terms later)
- "© 2026 Dance Tonight"
- The grey "Dummy data mode" box shows only on localhost.

## After log in
Go to the feed (or onboarding first if not finished). `/home` redirects to `/my-nights`.
