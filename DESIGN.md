# DESIGN.md: Dance Tonight visual style

How Dance Tonight should look. Coding agents read this before building any screen. The code version of these rules is the MUI theme in `Week 3 Coding Challenge/src/theme/`.

**Source:** adapted from the "warm marketplace" style file in the open collection [awesome-design-md](https://github.com/VoltAgent/awesome-design-md), chosen by Barbara on 9 Dec 2026. Only the general style rules were kept. No brand name, logo, font or picture from the source is used. Colours were adjusted so every text and control passes WCAG 2.2 AA (Web Content Accessibility Guidelines).

## Feel

Warm, welcoming, calm. A clean white page with near-black text and **one** clean orange accent, used sparingly: the main button on each screen, focus rings and the logo tile. Most of every screen is white and ink. Soft rounded corners. Medium-weight headings, never shouty. Trust comes from clear words and tidy layout, not decoration.

## Colour tokens

Three tiers: primitive (raw value) → semantic (purpose) → component. Screens use semantic tokens only.

| Semantic token | Value | Use | Contrast on white |
|---|---|---|---|
| `color.action.primary.bg` | `#C84B11` (orange 600) | Main button fill, links in accent, focus ring | 4.7:1 |
| `color.action.primary.bgHover` | `#9A3412` (orange 700) | Main button hover and pressed | 7.3:1 |
| `color.action.primary.text` | `#FFFFFF` | Text on main button | 4.7:1 on orange 600 |
| `color.action.primary.disabledBg` | `#FFEDD5` (orange 100) | Disabled main button (text in `color.text.muted`) | n/a |
| `color.brand.logo` | `#F76707` (orange 500) | Logo tile, favicon, app icon only. Never behind text | 3.0:1 |
| `color.text.primary` | `#222222` (ink) | Headings and body | 15.9:1 |
| `color.text.secondary` | `#3F3F3F` | Long running text | 10.4:1 |
| `color.text.muted` | `#6A6A6A` | Helper text, labels, "Not added" | 5.4:1 |
| `color.surface.canvas` | `#FFFFFF` | Page background | |
| `color.surface.soft` | `#F7F7F7` | "Coming soon" panels, skeletons | |
| `color.surface.strong` | `#F2F2F2` | Hover fill on quiet buttons | |
| `color.border.hairline` | `#DDDDDD` | Dividers, card borders (decorative only) | 1.4:1, never the only edge of a control |
| `color.border.control` | `#8C8C8C` | Input, checkbox and outlined button borders | 3.4:1 |
| `color.feedback.error` | `#C13515` | Error text, error borders | 5.6:1 |
| `color.feedback.success` | `#0B7A3E` | Success icon in toasts | 5.4:1 |
| `color.scrim` | `#000000` at 50% | Dialog backdrop | |

Rules: status is never shown by colour alone (always text, and an icon where it helps). No gradients. No dark mode in slice 1.

## Logo

A dancer mid-spin (arm up, skirt swirling) in white on an orange tile, next to "Dance Tonight" in ink. Files: `src/components/Logo.tsx`, `src/app/icon.svg` (favicon), `src/app/apple-icon.tsx` (phone home screen), `public/logo.svg`, `public/logo-full.svg`. Changed from coral to orange on 14 Dec 2026 (Barbara).

## Type

Font: **Inter** (free, open source) with the system sans-serif as fallback. One family for everything.

| Token | Size / weight / line height | Use |
|---|---|---|
| `type.display` | 32px / 700 / 1.25 (28px on phones) | Landing headline only |
| `type.h1` | 28px / 600 / 1.3 (24px on phones) | One per page: page title or onboarding question |
| `type.h2` | 20px / 600 / 1.3 | Card and section titles |
| `type.title` | 16px / 600 / 1.4 | Labels inside summaries ("Styles", "City") |
| `type.body` | 16px / 400 / 1.5 | Default text |
| `type.bodySmall` | 14px / 400 / 1.45 | Helper text, footer |
| `type.button` | 16px / 500, sentence case | All buttons |

Sentence case everywhere. No all-caps labels.

## Shape, space, elevation

- **Spacing:** 4 px base, 8 px rhythm: 4, 8, 12, 16, 24, 32, 48, 64. MUI `spacing(1)` = 8 px.
- **Radius:** 8 px buttons and inputs · 14 px cards and panels · full round for avatars and chips.
- **Elevation:** flat by default. One soft shadow tier only, for menus and dialogs. Cards use a 1 px hairline border instead of a shadow.
- **Max width:** 1120 px content; forms and onboarding sit in a centred 440–560 px column.

## Components (MUI mapping)

| Element | MUI | Style |
|---|---|---|
| Main button | `Button variant="contained"` | Coral fill, white text, 8 px radius, 48 px tall, no shadow. One per screen |
| Secondary button | `Button variant="outlined"` | White, ink text, 1 px control border |
| Quiet button | `Button variant="text"` | Ink text, underline on hover |
| Danger button | `Button color="error"` | Error red fill (delete account only) |
| Text field | `TextField` (outlined) | Label above the field (never placeholder-only), 8 px radius, 2 px coral border on focus |
| Choice | `Checkbox`, `Radio` inside `FormControl component="fieldset"` | 44 px tall rows, coral when ticked plus the tick mark |
| Card | `Card variant="outlined"` | 14 px radius, hairline border, 24 px padding |
| Coming soon panel | `Paper variant="outlined"` on soft surface | Calm, informative, no fake content |
| Toast | `Snackbar` + `Alert` | Bottom centre, announced politely |
| Dialog | `Dialog` | 14 px radius, focus starts on Cancel |
| Top bar | `AppBar` white, hairline bottom border | Logo word left, account menu right |

## Accessibility (built in, WCAG 2.2 AA)

- Focus: 2 px coral outline, 2 px offset, on every interactive element; never removed or hidden under the sticky top bar.
- Targets at least 44 × 44 px (minimum allowed is 24 × 24).
- Text 4.5:1, controls and focus 3:1 (values above already pass).
- Respect "reduce motion": no transitions over 200 ms, none at all when reduced.
- Works at 320 px wide and 200% zoom without sideways scrolling.

## Responsive

| Width | Layout |
|---|---|
| Phone (< 600 px) | One column, 16 px side margins, full-width buttons |
| Tablet (600–1023 px) | One column, 24–32 px margins |
| Laptop (≥ 1024 px) | Homes: 7 + 5 column grid (summary card + coming soon panel) |

Checked at 375, 768 and 1280 px.

## Don't

- Don't add a second accent colour.
- Don't use the accent for large backgrounds.
- Don't use photos or illustrations of real venues or people in slice 1.
- Don't copy any brand's name, logo, font or icons.
