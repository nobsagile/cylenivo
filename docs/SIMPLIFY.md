# Simplify Cylenivo

Decided on 2026-12-01. Cylenivo stays, but gets much smaller and a new look.
**This file is the work plan.** Decisions, packages and open questions live
here. Tick things off here, not in chat. Public summary: epic #176.

## New here? Start like this

1. Read "Why" and "Decisions" below.
2. Look at the mockup: `docs/mockups/core.html` (open in a browser, or via the
   Vite dev server at `/docs/mockups/core.html`). Variant D is the chosen look.
3. Read `docs/STYLEGUIDE.md`. It is the target design. The current app still
   runs on the old violet look until the rebuild.
4. Pick the next open package under "Work packages". The order matters.
5. CLAUDE.md still describes the current, full app. It gets rewritten in W4.

## Why

Cylenivo was built for every question a team might ask about flow. In practice
it gets used for one job:

> In the refinement, see what got finished since last time and what about it
> stands out.

Today that means: refresh all datasets, then per project open Tickets, filter
"Finished since" the last refinement, and read through the list. Dashboard,
charts, forecast and AI insights don't get looked at. Few people use the app,
so we shape it for our own use first. Simple and stupid.

## Decisions

### Scope

| Area | Decision |
|---|---|
| Jira connection, refresh all | keep |
| Tickets "finished since", ticket detail | keep, becomes the core screen |
| Config | keep, radically simpler: four buckets (below) |
| MCP server | keep |
| Calculation pipeline (`context.ts`, `aggregate.ts`, analyzers, tests) | keep, it is the tested foundation |
| Updater, release process | keep |
| Overview dashboard | cut. Numbers needed for "stands out" move into the core |
| Flow, Health, Trends and their charts | cut |
| Forecast | cut |
| AI Insights (LLM, three providers) | cut |
| Plugin system (registry, install) | cut. Third-party importers come back later as mapping files |
| Demo data (22,500 lines) | cut. Static example images on first start instead |
| Help page, info popovers | only where really needed |
| CSV import (#175) | deferred, but every decision must keep it possible |

Cut means delete, not hide. Git keeps the history.

### The core screen

- Title "Finished since <date>". The date is always picked by hand.
- A ticket **stands out** for one of three reasons. Each flagged ticket shows its reason.
  Rules decided in W1 (2026-12-02):
  - cycle time above the team's P85
  - rework: at least one move backwards inside Doing, or reopened (Done → Doing).
    Every single move back counts. A move back into To Do is not rework.
  - long in one status: more than 2× that status's P85 and more than 3 days
- "Usual" (P85s) = tickets finished in the 26 weeks before the window. Needs at
  least 10 tickets, otherwise the cycle time rule stays off.
- Flagged tickets first, sorted by number of reasons, then cycle time. No cap.
  Then "Nothing unusual" collapsed.
- Table: one column per signal (cycle time, went back, longest status), values
  only, no sentences. The row says *what* stands out.
- Ticket detail as a drawer: it says *where the time went*. Key facts (started,
  finished, cycle time), the status lane in time order with the move back marked,
  time per status vs. "usually up to". Only the drawer shows per-status usual values.
- Orange always means "above usual". No second signal color.

### Default config: four buckets

No required setup. Every status goes into one bucket:

| Bucket | Source (Jira API) | Source (CSV) |
|---|---|---|
| To Do | status category `new` | `Status Category` |
| Doing | status category `indeterminate` | `Status Category` |
| Done | category `done`, resolution not "won't do"-like | `Status Category` + `Resolution` |
| Obsolete | category `done`, resolution like "Won't Do", "Duplicate", "Obsolete" | `Resolution` |

- Cycle time runs from the first entry into Doing to Done. Obsolete tickets count nowhere.
- Status order: inferred from transitions, as today. No drag and drop. The order
  still drives "went backwards", so there is a simple way to fix it.
- Whoever wants more configures it in settings ("More precise measuring").
- Only fields that both Jira API and CSV have may be required.

### Import

- One door, many formats: Cylenivo recognises the data and converts it into its
  own format (same idea as Flow-Check, `~/code/nba/nba-flow-check`).
- Third-party importers: a mapping file (column → field, date format, status
  category names). No code from strangers runs in the app. Code plugins only
  if a mapping can't express a source.
- Later: users send us example data with explicit consent. Cylenivo writes an
  anonymised file, the user decides whether to send it. Nothing goes out automatically.

### Look

- **WFL brand**, like no-bullshit-agile.de/wfl/ and /agil-verstehen/. Details in `docs/STYLEGUIDE.md`.
- Logo: the Work-Feedback Loop circle. Drafts in `docs/mockups/logo.html`. App
  icon draft 2 (white loop on ink) proposed, not confirmed.

### Tech stack

Reviewed on 2026-12-01: keep Tauri + bun sidecar + Hono, cut hard.

- About 15 past incidents came from the sidecar (`106417b` macOS 27.2 signature,
  `0fde44e` SIGILL, `1d0266c` port, `e796009` cold start, `9971ba8` 0.0.0.0).
  About 4 from Tauri, about 5 from CI and packaging. The glue code is small (~450 lines).
- Moving logic into the WebView does not remove the bun binary (MCP needs it)
  and adds gaps: no transactions in plugin-sql, a broad HTTP scope, the Jira
  token in the WebView. Electron: no argument for it.
- Linux: ship **.deb only**. Drop rpm and the Arch package job.

## Work packages

In this order. A package is done when its boxes are ticked and it is committed.

### W1 · Check the core against real data ✓ (2026-12-02)

The mockup flags one ticket in five (41 of 186 in the large sample). Too many
for a refinement. Before more design or code:

- [x] Run the three "stands out" rules on our own datasets. Script:
      `server/scripts/w1-standout.ts` (read-only, run on a copy of the app DB).
- [x] Decide the rules. Result under "The core screen".
- [x] Data check. Result below.

Findings (4 of our projects, weekly windows, last 12 weeks, 112 tickets finished):

- The old config (start/end status) missed about half of all finished tickets:
  many skip the start or end status. The four buckets fix this, so W5 is a
  must, not a nice-to-have.
- Flagged with the decided rules: 33 %, that is 0–4 tickets per project per
  week. A cap would never bite. Stricter rules (P90, 2 moves back) gave 23 %,
  but drop single moves back, which we want to see.
- The usual time per status as a *median* does not work: most tickets pass
  through statuses like "ready for X" in minutes, the median is ~0.1 days and
  "3× usual" is always true. Hence P85 per status.
- The status rule rarely flags a ticket on its own. Its value is the reason
  text: it tells where the time went.
- Data: per-status P85 and weekly throughput come from transitions, no new
  import needed. Buckets need Jira status categories and the resolution (W5).
  The script guessed buckets from status names.

### W2 · Finish the mockup ← next

- [x] Update the core screen with the rules from W1. Reasons read "usually up to X d" (= P85), no "P85" in the UI.
- [x] Table and ticket view: one column per signal, drawer shows where the time went.
      Design details (spacing, wrapping) come later.
- [ ] First start: connect Jira, static example images instead of demo data.
- [ ] Date picker for "finished since".
- [ ] Empty states: no projects, nothing finished, nothing stands out.
- [ ] Refresh flow: refreshing all projects, errors.
- [ ] Settings: correct the status order when it was inferred wrong.
- [ ] Confirm the app icon.

### W3 · Cut

- [ ] Delete in frontend and server: dashboard, Flow, Health, Trends, Forecast,
      AI Insights and LLM routes, plugin system, demo data, charts (recharts).
- [ ] Reduce Radix to what the new screens need (Dialog, Popover, or native elements).
      Update `src/test/radix-single-instance.test.ts`.
- [ ] Tests follow. The calculation tests stay.
- [ ] Release workflow: .deb only, drop rpm and the Arch job.
- [ ] Close the issues that belong to cut features (see "Issues").

### W4 · Build

- [ ] New app shell (top bar, no sidebar) and the screens from the mockup, per `docs/STYLEGUIDE.md`.
- [ ] Ship Bricolage Grotesque and IBM Plex Mono as woff2 (OFL), from `wfl-landingpage/static/fonts/`.
- [ ] New app icon (`tauri icon`).
- [ ] CI: a macOS job in `ci.yml` that compiles and signs the sidecar and starts `--mcp` and `/health`.
- [ ] Rewrite CLAUDE.md for the new app.

### W5 · Four-bucket default (#174)

- [ ] Import status categories and the resolution from Jira, and all tickets, not only Done.
- [ ] Default config from buckets. Settings to change a bucket.

### W6 · Release

- [ ] Changelog (with the `nba-schreibstil` skill): what is gone, why, and how
      to stay on the old version (download v1.13.0, the last full version, from
      GitHub releases, click "Later" in the update dialog).
- [ ] A prominent hint in the update dialog for this release (#68).
- [ ] README: new feature list and screenshot.

### W7 · Website (`gh-pages`, #177)

- [ ] New look in the WFL brand, matching the app.
- [ ] New text: the one job, the three signals, no dropped features.
- [ ] Download button: macOS, Windows, Linux .deb only.
- [ ] New screenshot (`assets/screenshot.png`) and logo.

### Later

- [ ] CSV import and the multi-importer (#175), as a plain TS module in the server.
- [ ] Mapping files for third-party importers.
- [ ] Consent-based example data from users.

## Open decisions

- ~~"Stands out" rules~~: decided in W1, see "The core screen".
- App icon: draft 2 or another. In W2.

## Issues

Open:

| Issue | In this plan |
|---|---|
| #176 Simplify Cylenivo (epic) | this file |
| #177 Website | W7 |
| #174 Onboarding default config | W5. Commented: four buckets incl. obsolete, CSV-compatible |
| #175 Jira CSV import | Later. Commented: one import door, mapping files |
| #68 Hint in update dialog | W6 |
| #110 Jira URL not found | Bug, independent |
| #11 Sponsor link | Not related |

Closed on 2026-12-01 as not planned, each with a comment: #43 and #87 (covered
by #175), #90, #91, #16 (cut features), #42 (out of scope for now), #64
(covered by the Obsolete bucket).

## Done so far (2026-12-01)

- v1.12.0 released: update notes from `CHANGELOG.md`, delta since the installed
  version, "What's new" after an update.
- v1.13.0 released: type scale raised (13/15 px), Cmd/Ctrl zoom, typography
  guard test, smaller release notes dialogs. This is the last full version.
- This plan, the WFL styleguide, the mockups (`core.html`, `logo.html`).
- Tech stack review (above).
