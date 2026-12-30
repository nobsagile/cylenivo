# Changelog

What changed in Cylenivo, written for the people who use it.
The app shows these notes in the update dialog, and once more after an update.

How to write an entry:
- Say what the user sees or can now do. Not what the code does.
- Name the screen or the button. "Tickets page", not "the UI".
- Short sentences, plain verbs. No em dashes, no filler like "seamless" or "improved experience".
- `### Highlights` is for new features worth a look. Format: `- **Short title.** One or two sentences on what it does for you.`
- Other sections: `### Added`, `### Changed`, `### Fixed`, `### Security`.
- Dependency bumps get no line of their own. If one fixes a security issue in a library the app ships, say which one under `### Security`. Dev-only tools don't count.
- New work goes under `## [Unreleased]`. On release, rename that heading to `## [x.y.z] - YYYY-MM-DD`.

## [Unreleased]

## [1.13.3] - 2026-12-30

### Security
- Fixed known issues in a library the app ships: hono (runs the local server inside the app).

## [1.13.2] - 2026-12-23

### Security
- Fixed known issues in two libraries the app ships: es-toolkit (used by the charts) and i18next (text translations).

## [1.13.1] - 2026-12-09

### Fixed
- Tickets you excluded stay excluded when you refresh a dataset. Before, a refresh put them back into every chart and number.

## [1.13.0] - 2026-12-01

### Added
- Zoom the whole app in and out with Cmd + plus and Cmd + minus (Ctrl on Windows and Linux).

### Changed
- Text across the app is larger and easier to read, charts included.
- The update dialog and the "What's new" dialog are wider and taller, so you read more without scrolling.

## [1.12.0] - 2026-12-01

### Added
- The update dialog now lists every change since the version you have installed, new features first. Skipped a few updates? You now see all of them.
- After an update, Cylenivo shows once what is new.

### Security
- Fixed known issues in two libraries the app ships: i18next (text translations) and cookie (desktop shell).

## [1.11.3] - 2026-11-23

### Changed
- Updated bundled libraries. Nothing changes for you.

## [1.11.2] - 2026-11-21

### Fixed
- Cylenivo starts again on macOS 27.2 and later. macOS had stopped the background server right at launch. The AI assistant connection (MCP) had the same problem and works again too.

## [1.11.1] - 2026-11-16

### Changed
- Updated bundled libraries. Nothing changes for you.

## [1.11.0] - 2026-11-12

### Highlights
- **Refresh all datasets at once.** Click the new refresh icon next to "Project" in the sidebar. Cylenivo fetches fresh data for every dataset with a Jira or plugin connection, one after the other.

## [1.10.0] - 2026-11-09

### Highlights
- **"Finished since" filter on the Tickets page.** Pick a date and you see only tickets that got done on or after it. For a weekly review, pick last Monday.

## [1.9.1] - 2026-11-05

### Fixed
- Internal test fixes. Nothing changes for you.

## [1.9.0] - 2026-11-05

### Highlights
- **Ask your AI assistant about your flow metrics.** Claude Desktop, Cursor, LM Studio and VS Code can now read your datasets, cycle and lead time, rework and forecasts. Read-only, and the data stays on your machine. Setup: Settings → AI.

Older versions: see [GitHub releases](https://github.com/nobsagile/cylenivo/releases).
