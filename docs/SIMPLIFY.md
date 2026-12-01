# Simplify Cylenivo

Decided on 2026-12-01. Cylenivo stays, but gets much smaller and a new look.
This file holds the decisions and the order of work. Tick things off here.

## Why

Cylenivo was built for every question a team might ask about flow. In practice
it gets used for one job:

> In the refinement, see what got finished since last time and what about it
> stands out.

Today that means: refresh all datasets, then per project open Tickets, filter
"Finished since" the last refinement, and read through the list. The dashboard,
charts, forecast and AI insights don't get looked at. Few people use the app,
so we can shape it for our own use first. Simple and stupid.

## What stands out about a ticket

The core screen is built around these three signals:

- **Cycle time far above the usual** (e.g. above the team's P85)
- **Rework:** the ticket moved backwards at least once
- **Long in one status:** time in a single status far above the usual for that status

Each flagged ticket shows *why* it is flagged. No score, no traffic light without a reason.

## Keep, cut, defer

| Area | Decision |
|---|---|
| Jira connection, refresh all | keep |
| Tickets with "Finished since", ticket detail | keep, becomes the core |
| Config (status order, start, end, mode) | keep, but radically simpler (see below) |
| MCP server | keep |
| Calculation pipeline (`context.ts`, `aggregate.ts`, analyzers, tests) | keep, it is the tested foundation |
| Updater, release process | keep |
| Overview dashboard | cut. The numbers needed for "stands out" move into the core |
| Flow, Health, Trends pages and their charts | cut |
| Forecast | cut |
| AI Insights (LLM, three providers) | cut |
| Plugin system (registry, install) | cut for now. Importers from other people are wanted later, see "Import" |
| Demo data (22,500 lines) | cut. Static example images on first start instead, so people get an impression |
| Help page, info popovers | only where really needed |
| CSV import (#175) | deferred, but every design decision must keep it possible |

Cut means delete, not hide. Git keeps the history.

## Default config: four buckets

No required setup. The default sorts every status into one of four buckets:

| Bucket | Source (Jira API) | Source (CSV) |
|---|---|---|
| To Do | status category `new` | `Status Category` |
| Doing | status category `indeterminate` | `Status Category` |
| Done | category `done`, resolution not "won't do"-like | `Status Category` + `Resolution` |
| Obsolete | category `done`, resolution like "Won't Do", "Duplicate", "Obsolete" | `Resolution` |

Cycle time runs from first entry into Doing to Done. Obsolete tickets don't
count in any metric. Whoever wants more detail configures it, as today.

Needs: the Jira import must fetch status categories and the resolution. Today
it fetches only `summary`, `issuetype`, `created` and the changelog, and only
tickets in category Done. Updates #174.

The default must work for CSV too, so it may only rely on fields both sources have.

## Import: one door, many formats (later)

Same idea as in Flow-Check: Cylenivo recognises the data on import and converts
it into its own format. Jira API, Jira CSV and later other tools are just
importers behind that door. This is where plugins come back: a plugin is an
importer someone else wrote. Updates #175.

Also later: users can send us example data from their systems, with explicit
consent. Local first: Cylenivo writes an anonymised file, the user decides
whether to send it. Nothing goes out automatically.

## Order of work

1. **Mockup and design.** Design the core screen first, as a clickable mockup,
   no app code yet. Settle the new look step by step on that screen and write
   a short, practical styleguide alongside (replaces `docs/STYLEGUIDE.md`).
   Screens: first start (connect Jira, example images), "Since last
   refinement" across all projects, ticket detail, minimal settings.
2. **Cut.** Delete the cut areas in server and frontend. Tests and CLAUDE.md follow.
3. **Build.** New app shell and the few screens, on the existing server.
4. **Four-bucket default.** Import categories and resolution, default config, #174.
5. **Release.** Changelog says honestly what is gone, why, and how to stay on
   the old version (download v1.12.0 from GitHub releases, click "Later" in the
   update dialog). Update README and landing page (`gh-pages`).

## Tech stack review (2026-12-01, not decided yet)

Question: now that the app gets much smaller, is Tauri + bun sidecar + Hono
still right? Findings from the git history (520 commits):

- About 15 incidents came from the sidecar design: bun-compile signature on
  macOS 27.2 (`106417b`), SIGILL on old CPUs (`0fde44e`), AppImage dropped,
  process outliving the app, port and cold-start races (`1d0266c`, `e796009`),
  API bound to 0.0.0.0 (`9971ba8`). About 4 from Tauri itself (updater), about
  5 from CI and packaging (Arch, release notes).
- The glue code is small (~450 lines). The cost is in build and release.
- Moving logic into the WebView (Tauri SQL + HTTP plugins) does not remove the
  bun binary: MCP mode still needs it. It adds new gaps: no transactions across
  calls in plugin-sql, a broad `https://*` HTTP scope, the Jira token in the WebView.
- Electron: no argument for it.

Recommendation: keep the stack, cut hard. Reduce Radix to Dialog and Popover
(or native elements), drop recharts, react-markdown if unused. Add a macOS job
to `ci.yml` that compiles the sidecar, signs it and starts `--mcp` and `/health`,
so the next macOS or bun break shows up before a release. Build the CSV and
multi-importer as a plain TS module in the server, so app and MCP share it.

Decided:
- Linux: ship **.deb only** (Debian, Ubuntu, Mint, Pop!_OS: the most common
  desktop family). Drop rpm and the Arch package job.
- Third-party importers: start with a mapping file
  (column → field, date format, status category names). No code from strangers
  runs inside the app. Code plugins only if a mapping can't express a source.
- Status order: buckets plus the order inferred from
  transitions, no drag and drop. The order still matters for "went backwards",
  so keep a simple way to fix it if the inferred order is wrong.

## Open

- Data check (maybe phase 2): for every element in the mockups, do we have the
  data? E.g. obsolete needs the resolution, "usual time per status" needs a
  per-status median, the weekly bars need throughput per project.

## Decided along the way

- "Since last refinement" date: always picked by hand, as in today's ticket filter.
- Visual direction: **D, WFL brand**, like no-bullshit-agile.de/wfl/ and
  /agil-verstehen/: ink #1d2d35, petrol #2e7788, Bricolage for headings,
  IBM Plex Mono for keys and numbers, square corners. Written down in
  `docs/STYLEGUIDE.md`. Variant C (warm light) stays in the mockup for comparison only. (paper tone, brown ink, orange accent),
  inspired by the status view of the Mole app. Mockup: `docs/mockups/core.html`.
- New app icon and logo, based on the two circular arrows of the Work-Feedback
  Loop. Drafts: `docs/mockups/logo.html`.
- The design must survive a realistic data volume (many projects, hundreds of
  tickets, long names), settings, and further screens. The mockup has a
  "large data" switch and a settings screen for that.
- Stress test findings: more than five projects don't fit as pills, so the
  nav switches to "All" plus a project list. Unremarkable tickets sit below a
  divider and start collapsed. Long titles truncate on one line.
- With the plain P85 rule, about one ticket in five gets flagged (41 of 186 in
  the large sample). Too many to discuss in a refinement. The "stands out"
  rules need to be stricter or ranked. To decide before building.
