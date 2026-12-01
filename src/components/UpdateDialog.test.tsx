import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderUI } from '@/test/ui'
import { UpdateDialog } from './UpdateDialog'

const BODY = `## [1.12.0] - 2026-12-05

### Highlights
- **Big thing.** It does stuff.

### Fixed
- Crash on start.

## [1.11.0] - 2026-11-12

### Highlights
- **Refresh all.** One click.

## [1.10.0] - 2026-11-09

### Highlights
- **Old feature.** Already installed.

Full changelog: https://github.com/nobsagile/cylenivo/blob/master/CHANGELOG.md`

function update(body: string | undefined, currentVersion = '1.10.0') {
  return { version: '1.12.0', currentVersion, body, downloadAndInstall: vi.fn() }
}

describe('UpdateDialog', () => {
  it('shows highlights of every version since the installed one, not older ones', () => {
    renderUI(<UpdateDialog update={update(BODY)} onClose={() => {}} />)
    expect(screen.getByText('Big thing.')).toBeInTheDocument()
    expect(screen.getByText('Refresh all.')).toBeInTheDocument()
    expect(screen.queryByText('Old feature.')).not.toBeInTheDocument()
    expect(screen.getByText('Crash on start.')).toBeInTheDocument()
    expect(screen.getByText('Changes since your version 1.10.0:')).toBeInTheDocument()
  })

  it('falls back to the raw body for old commit-list notes', () => {
    renderUI(<UpdateDialog update={update('- build(deps): bump hono (#165)')} onClose={() => {}} />)
    expect(screen.getByText('- build(deps): bump hono (#165)')).toBeInTheDocument()
  })
})
