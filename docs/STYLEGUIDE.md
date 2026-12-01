# Cylenivo Styleguide

Short on purpose. Cylenivo looks like the Work-Feedback Loop pages on
no-bullshit-agile.de ([/wfl/](https://no-bullshit-agile.de/wfl/),
[/agil-verstehen/](https://no-bullshit-agile.de/agil-verstehen/)): ink on white,
one petrol accent, square corners. Decided on 2026-12-01 for the redesign
(`docs/SIMPLIFY.md`). Reference screen: `docs/mockups/core.html`, variant D.

**Status:** this is the target. The current app still runs on the old violet
look until the rebuild. New screens follow this file. Old screens are not
patched to it one by one, they get replaced.

If code and this file disagree, fix one of them.

## Principles

1. **One job.** The app answers: what got finished since the last refinement,
   and what about it stands out. Anything that doesn't help with that stays out.
2. **Every number says what it is based on.** "8.1 d in Review · usual 1.2 d",
   not a red dot.
3. **Color means something.** Ink for content, petrol for actions, orange only
   for what stands out. Nothing colored for decoration.
4. **Plain words.** Short labels, no jargon the user has to learn first.

## Color

Tokens are copied from the site's `:root`, the names in brackets are the site's own.

| Token | Value | Use |
|---|---|---|
| `ink` (tinte) | `#1d2d35` | Headings, numbers, primary button, logo |
| `text` | `#33454e` | Body text, table text |
| `muted` (gedimmt) | `#5d6f78` | Secondary text, labels, keys, dates. The lightest color allowed for text |
| `accent` (signal) | `#2e7788` | Links, selected state, the date you can change |
| `accent-strong` (signal-satt) | `#1f5a68` | Hover and pressed state of accent |
| `bg` (grund) | `#ffffff` | Page |
| `panel` (brett) | `#f1f4f5` | Stat panels, settings sections, chips, row hover |
| `line` (linie) | `#dae0e2` | Borders and dividers |
| `edge` (kante) | `#7b8a90` | Input borders, hover borders |
| `shadow` (schatten) | `0 12px 40px rgba(29,45,53,.18)` | Only for things that float: drawer, menu, dialog |

Added for Cylenivo (not on the site):

| Token | Value | Use |
|---|---|---|
| `flag` | `#c2571a` | Stands out: the row marker, "above P85", "long in status" |
| `back` | `#b3261e` | Went backwards (rework) |
| `bar` | `#9fb0b7` | Neutral bars, e.g. cycle time below P85 |
| `bar-track` | `#e6ebed` | Track behind bars |

Rules:
- Text never lighter than `muted`. Lighter tones are for bars, tracks and lines.
- `flag` and `back` only for tickets that stand out. Not for headings, buttons or decoration.
- No gradients, no tinted page backgrounds.

## Type

Three families, all shipped with the app as woff2 (SIL Open Font License, same
files as the site in `wfl-landingpage/static/fonts/`). No web fonts at runtime:
the app works offline and the CSP allows fonts only from `'self'`.

| Family | Use |
|---|---|
| **Bricolage Grotesque** 700 | Page title, the big numbers in panels, the drawer title, the app name |
| **IBM Plex Mono** 400 / 600 | Ticket keys, dates, durations, labels, chips, badges, column headers |
| **System sans** (`-apple-system`, `Segoe UI`, `system-ui`) | Everything else: ticket titles, body text, buttons, forms |

The site's reading serif (Literata) is not used. It is made for long text, the app has none.

Sizes come from the type scale in `src/index.css`:

| Token | Size | Use |
|---|---|---|
| `text-2xs` | 12px | Labels, column headers, chips, badges. Nothing goes below this |
| `text-xs` | 13px | Keys, dates, meta lines, hints |
| `text-sm` | 15px | Default: ticket titles, table text, buttons, forms |
| `text-xl` | 20px | Drawer title |
| `text-2xl` | 24px | Page title ("Finished since …") |
| `text-4xl` | 36px | Big numbers in stat panels |

Rules:
- **No arbitrary sizes** (`text-[10px]`). `src/test/typography.test.ts` fails otherwise.
- Labels and column headers: mono, normal case. No uppercase with wide letter spacing, that was the old look.
- Numbers use tabular figures (`font-variant-numeric: tabular-nums`) so columns line up.
- To make the whole app bigger or smaller, change the tokens, not the components. Users can zoom with Cmd/Ctrl + and −.

## Shapes and space

- Corners: 2px for buttons, chips, toggles. 3px for panels and tables. Nothing round except status dots.
- Panels are flat: `panel` background, no border, no shadow.
- The ticket table sits on white with a `line` border.
- Spacing steps: 4, 8, 12, 16, 24 px. Page padding 24px, gap between panels 14px.
- The top bar ends with a `line` divider.

## Building blocks

| Block | How it looks |
|---|---|
| Top bar | Logo mark + "Cylenivo" left, project switch centered, refresh state and settings right |
| Project switch | Up to five projects: segmented pills, the active one ink-filled. More than five: "All projects" plus one pill that opens a list |
| Page title | "Finished since" in Bricolage, the date in `accent`, underlined, clickable |
| Stat panel | Mono label top left, badge top right, big Bricolage number with a small unit, one line of context at the bottom |
| Ticket row | `flag` marker on the left if it stands out. Mono key, title (one line, truncated), type in `muted`. Reasons as chips below. Cycle time bar with a P85 tick, value right-aligned in mono |
| Divider row | "Nothing unusual · 178" separates flagged tickets from the rest. The rest starts collapsed when long |
| Chip | Mono, 12px, `panel` background. Text in `flag` or `back` when it is a reason |
| Primary button | Ink fill, white text |
| Secondary button | White, `line` border, `edge` on hover |
| Segmented toggle | `panel` track, the active segment white with a `line` outline |
| Drawer | Slides in from the right, white, `shadow`. Status lane, time per status vs. usual, the path with the backward step marked |

## Logo

The loop from the Work-Feedback Loop: two arcs on one circle, open arrowheads,
round caps. Paths are taken from the site's `#kreis` SVG. Drafts:
`docs/mockups/logo.html`.

- Next to the name: the loop in `ink`, single color.
- App icon: the loop in white on an `ink` tile (draft 2). Draft to confirm.

## Layout

- Window minimum is 1024 × 680. Check every screen at that size.
- Content max width 1240px, centered. Settings max width 860px.
- No sidebar. Navigation is the top bar.
- Must hold up with many projects, hundreds of tickets and long names.
  The mockup's "Large" switch is the test.

## Rules kept from before

- All UI strings via `t('key')`, including `title` and `aria-label`.
- No decorative icons in dialogs and notes. A sparkle next to "New" reads like an AI product.
- Info popovers only where a number really needs explaining.
- Charts are gone in the new app. If one comes back, its font size comes from `src/lib/chartTheme.ts`.
