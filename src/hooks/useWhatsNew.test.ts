import { describe, it, expect } from 'vitest'
import { parseChangelog } from '@/lib/changelog'
import { decideWhatsNew } from './useWhatsNew'

const releases = parseChangelog(`
## [1.13.1] - 2026-12-20
### Changed
- Updated libraries.

## [1.13.0] - 2026-12-15
### Fixed
- A bug.

## [1.12.0] - 2026-12-05
### Highlights
- **Big thing.** It does stuff.
### Added
- Small thing.

## [1.11.0] - 2026-11-12
### Highlights
- **Refresh all.** One click.
`)

describe('decideWhatsNew', () => {
  it('shows nothing when this version was already seen', () => {
    expect(decideWhatsNew(releases, '1.13.1', '1.13.1', true)).toBeNull()
    expect(decideWhatsNew(releases, '1.14.0', '1.13.1', true)).toBeNull()
  })

  it('shows every highlight since the last seen version', () => {
    const d = decideWhatsNew(releases, '1.10.0', '1.13.1', true)
    expect(d?.highlights.map((h) => h.version)).toEqual(['1.12.0', '1.11.0'])
    expect(d?.releases.map((r) => r.version)).toEqual(['1.13.1', '1.13.0', '1.12.0', '1.11.0'])
  })

  it('stays quiet for patch-only deltas', () => {
    expect(decideWhatsNew(releases, '1.12.0', '1.13.1', true)).toBeNull()
  })

  it('fresh install (no last seen, no data): nothing', () => {
    expect(decideWhatsNew(releases, null, '1.12.0', false)).toBeNull()
  })

  it('update from before the feature (no last seen, has data): current version only', () => {
    const d = decideWhatsNew(releases, null, '1.12.0', true)
    expect(d?.releases.map((r) => r.version)).toEqual(['1.12.0'])
    expect(d?.highlights).toHaveLength(1)
  })
})
