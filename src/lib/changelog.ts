// Parses CHANGELOG.md (Keep a Changelog format) and renders release notes.
//
// Used in two places:
// - the app: update dialog (notes come from latest.json) and "What's new"
//   after an update (notes come from the CHANGELOG.md bundled into the build)
// - scripts/release-notes.js: builds the release body for GitHub + latest.json
//
// No imports on purpose: Node 24 runs this file directly via type stripping,
// so it must stay plain TypeScript without enums or path aliases.

export interface ChangelogSection {
  title: string
  items: string[]
}

export interface ChangelogRelease {
  version: string
  date: string | null
  sections: ChangelogSection[]
}

export const HIGHLIGHTS = 'Highlights'

/** How many versions the release body (and so the update dialog) carries. */
export const RELEASE_BODY_VERSIONS = 10

const RELEASE_HEADING = /^##\s+\[?([^\]\s]+)\]?(?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/
const SECTION_HEADING = /^###\s+(.+?)\s*$/
const LIST_ITEM = /^[-*]\s+(.*)$/

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = []
  let release: ChangelogRelease | null = null
  let section: ChangelogSection | null = null

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd()

    const rel = RELEASE_HEADING.exec(line)
    if (rel) {
      release = { version: rel[1].replace(/^v/, ''), date: rel[2] ?? null, sections: [] }
      section = null
      releases.push(release)
      continue
    }
    if (!release) continue

    const sec = SECTION_HEADING.exec(line)
    if (sec) {
      section = { title: sec[1], items: [] }
      release.sections.push(section)
      continue
    }
    if (!section) continue

    const item = LIST_ITEM.exec(line)
    if (item) {
      section.items.push(item[1].trim())
    } else if (/^\s+\S/.test(line) && section.items.length > 0) {
      // indented continuation of the previous item
      section.items[section.items.length - 1] += ' ' + line.trim()
    }
  }

  for (const r of releases) r.sections = r.sections.filter((s) => s.items.length > 0)
  return releases
}

function versionParts(v: string): number[] | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(v.trim())
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

export function isVersion(v: string): boolean {
  return versionParts(v) !== null
}

/** Negative if a < b, positive if a > b. Non-versions (e.g. "Unreleased") sort as equal. */
export function compareVersions(a: string, b: string): number {
  const pa = versionParts(a)
  const pb = versionParts(b)
  if (!pa || !pb) return 0
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]
  return 0
}

/**
 * Released versions with from < version <= to, newest first.
 * `from` null means "everything up to `to`".
 */
export function releasesBetween(
  releases: ChangelogRelease[],
  from: string | null,
  to: string,
): ChangelogRelease[] {
  return releases
    .filter((r) => isVersion(r.version))
    .filter((r) => compareVersions(r.version, to) <= 0)
    .filter((r) => from === null || compareVersions(r.version, from) > 0)
    .sort((a, b) => compareVersions(b.version, a.version))
}

export interface ReleaseDelta {
  /** Highlights from all versions in the delta, newest first. */
  highlights: { version: string; text: string }[]
  /** Every version in the delta with its non-highlight sections, newest first. */
  releases: ChangelogRelease[]
  /** True when `from` is older than the oldest version we have notes for. */
  truncated: boolean
}

export function buildDelta(
  releases: ChangelogRelease[],
  from: string | null,
  to: string,
): ReleaseDelta {
  const inRange = releasesBetween(releases, from, to)
  const highlights = inRange.flatMap((r) =>
    r.sections
      .filter((s) => s.title === HIGHLIGHTS)
      .flatMap((s) => s.items.map((text) => ({ version: r.version, text }))),
  )
  const rest = inRange.map((r) => ({
    ...r,
    sections: r.sections.filter((s) => s.title !== HIGHLIGHTS),
  }))

  const known = releases.filter((r) => isVersion(r.version))
  const oldest = known.reduce<string | null>(
    (min, r) => (min === null || compareVersions(r.version, min) < 0 ? r.version : min),
    null,
  )
  // `from` is older than all notes we have: versions in between may be missing.
  const truncated = from !== null && oldest !== null && compareVersions(from, oldest) < 0

  return { highlights, releases: rest, truncated }
}

export function renderReleases(releases: ChangelogRelease[]): string {
  return releases
    .map((r) => {
      const heading = `## [${r.version}]${r.date ? ` - ${r.date}` : ''}`
      const body = r.sections.map((s) => `### ${s.title}\n${s.items.map((i) => `- ${i}`).join('\n')}`)
      return [heading, ...body].join('\n\n')
    })
    .join('\n\n')
}
