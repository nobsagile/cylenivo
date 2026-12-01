import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'
import {
  buildDelta,
  compareVersions,
  parseChangelog,
  releasesBetween,
  renderReleases,
  HIGHLIGHTS,
} from './changelog'

const MD = `# Changelog

Intro text with - a dash that is not an item.

## [Unreleased]

### Added
- Work in progress.

## [1.12.0] - 2026-12-05

### Highlights
- **Big thing.** It does stuff.

### Fixed
- A bug,
  continued on the next line.

## [1.11.1] - 2026-11-16

### Changed
- Updated libraries.

## [1.11.0] - 2026-11-12

### Highlights
- **Refresh all.** One click.

### Empty

## [1.9.0] - 2026-11-05

### Highlights
- **MCP.** Ask your assistant.

Older versions: see GitHub.
`

describe('parseChangelog', () => {
  const releases = parseChangelog(MD)

  it('reads versions, dates and sections in file order', () => {
    expect(releases.map((r) => r.version)).toEqual(['Unreleased', '1.12.0', '1.11.1', '1.11.0', '1.9.0'])
    expect(releases[1].date).toBe('2026-12-05')
    expect(releases[0].date).toBeNull()
    expect(releases[1].sections.map((s) => s.title)).toEqual([HIGHLIGHTS, 'Fixed'])
  })

  it('joins indented continuation lines and ignores text outside sections', () => {
    expect(releases[1].sections[1].items).toEqual(['A bug, continued on the next line.'])
    expect(releases[4].sections[0].items).toEqual(['**MCP.** Ask your assistant.'])
  })

  it('drops empty sections', () => {
    expect(releases[3].sections.map((s) => s.title)).toEqual([HIGHLIGHTS])
  })

  it('returns nothing for a plain commit list (pre-1.12 release bodies)', () => {
    expect(parseChangelog('- build(deps): bump hono (#165)\n- fix x')).toEqual([])
  })
})

describe('compareVersions', () => {
  it('compares numerically, not as strings', () => {
    expect(compareVersions('1.10.0', '1.9.1')).toBeGreaterThan(0)
    expect(compareVersions('v1.9.1', '1.9.1')).toBe(0)
    expect(compareVersions('1.9.0', '1.11.0')).toBeLessThan(0)
  })
})

describe('releasesBetween / buildDelta', () => {
  const releases = parseChangelog(MD)

  it('takes versions above `from` up to `to`, newest first, never Unreleased', () => {
    expect(releasesBetween(releases, '1.9.0', '1.12.0').map((r) => r.version)).toEqual(['1.12.0', '1.11.1', '1.11.0'])
    expect(releasesBetween(releases, null, '1.11.1').map((r) => r.version)).toEqual(['1.11.1', '1.11.0', '1.9.0'])
  })

  it('puts highlights of every skipped version on top', () => {
    const d = buildDelta(releases, '1.9.0', '1.12.0')
    expect(d.highlights).toEqual([
      { version: '1.12.0', text: '**Big thing.** It does stuff.' },
      { version: '1.11.0', text: '**Refresh all.** One click.' },
    ])
    expect(d.releases[0].sections.map((s) => s.title)).toEqual(['Fixed'])
    expect(d.truncated).toBe(false)
  })

  it('flags a delta that reaches past the oldest known notes', () => {
    expect(buildDelta(releases, '1.5.0', '1.12.0').truncated).toBe(true)
    expect(buildDelta(releases, '1.9.0', '1.12.0').truncated).toBe(false)
  })
})

describe('renderReleases', () => {
  it('round-trips through parseChangelog', () => {
    const picked = releasesBetween(parseChangelog(MD), null, '1.12.0')
    expect(parseChangelog(renderReleases(picked))).toEqual(picked)
  })
})

// Guards for the real file: the app bundles it and the release body is built from it.
describe('CHANGELOG.md', () => {
  const text = readFileSync(join(__dirname, '../../CHANGELOG.md'), 'utf8')
  const releases = parseChangelog(text)

  it('parses, and every released version has at least one entry', () => {
    const released = releases.filter((r) => r.version !== 'Unreleased')
    expect(released.length).toBeGreaterThan(0)
    for (const r of released) {
      expect(r.date, `date for ${r.version}`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(r.sections.length, `entries for ${r.version}`).toBeGreaterThan(0)
    }
  })

  it('has versions in descending order', () => {
    const versions = releases.filter((r) => r.version !== 'Unreleased').map((r) => r.version)
    const sorted = [...versions].sort((a, b) => compareVersions(b, a))
    expect(versions).toEqual(sorted)
  })

  it('uses no em dashes (style rule, see header of CHANGELOG.md)', () => {
    expect(text).not.toContain('—')
  })
})
