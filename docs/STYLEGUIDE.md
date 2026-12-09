# Cylenivo Styleguide

Short on purpose. It records the decisions the code already follows, so new
screens look like the old ones. If code and this file disagree, fix one of them.

## Type scale

Tailwind v4, tokens in `src/index.css` (`@theme`). Two tokens are raised on
purpose: Tailwind's defaults are too small for a data app on the desktop.

| Token | Size | Use for |
|---|---|---|
| `text-2xs` | 12px | Smallest text. Uppercase labels, axis-like scales, badges. Nothing goes below this. |
| `text-xs` | 13px | Secondary text: hints, meta lines, table details, captions. |
| `text-sm` | 15px | Default body text. Tables, card titles, form fields, buttons. |
| `text-base` | 16px | Rare. Running text in larger blocks. |
| `text-lg` / `text-xl` | 18 / 20px | Page titles. |
| `text-2xl` / `text-3xl` | 24 / 30px | Big metric numbers in cards (`font-bold`). Welcome title. |

Rules:
- **No arbitrary sizes** (`text-[10px]`, `text-[0.7rem]`). Pick a token. `src/test/typography.test.ts` fails otherwise.
- To make the whole app bigger or smaller, change the tokens in `index.css`, not the components.
- Charts (recharts) take pixel numbers, not CSS: use `CHART_FONT_SIZE` / `CHART_TOOLTIP_FONT_SIZE` from `src/lib/chartTheme.ts`. No literal `fontSize: 11`.
- Users can zoom the whole app with Cmd/Ctrl + and − (`zoomHotkeysEnabled` in `tauri.conf.json`).

## Recurring patterns

| Element | Classes |
|---|---|
| Card title | `text-sm font-semibold text-gray-700` + info icon (see below) |
| Metric number | `text-2xl font-bold text-gray-900` |
| Section label | `text-2xs font-semibold uppercase tracking-wider text-gray-500` |
| Meta / hint line | `text-xs text-gray-500` |

## Color

- Primary: violet (`violet-600` for actions and links, `violet-50` for tinted backgrounds). Defined as `--primary` in `index.css`.
- Text: `gray-900` headings and numbers, `gray-700` titles, `gray-600` body, `gray-500` secondary text.
- `gray-400` and lighter: only for icons, placeholders, disabled states and decoration. Not for text someone has to read. On white it is too faint (about 2.5:1 contrast). The code still uses it for text in many places; move those to `gray-500` when you touch them.
- Status colors: amber for warnings, rose for errors and P85 lines, emerald for averages and "good". Status colors on the board come from `src/lib/statusColors.ts`.

## Fixed rules from CLAUDE.md (repeated here so they are in one place)

- Every chart and metric card gets an info icon: `<Popover>` + `<Info>`, text in `en.json` under `help.*`.
- All UI strings via `t('key')`, including `title` and `aria-label`.
- No icons as decoration in dialogs and notes. A sparkle next to "New" reads like an AI product.

## Layout

- Window minimum is 1024 × 680. Check new screens at that size: bigger text wraps earlier.
- Sidebar is fixed at `w-64` (256px). Long dataset names truncate, they do not wrap.
