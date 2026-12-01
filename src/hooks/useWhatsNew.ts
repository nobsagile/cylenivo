import { useEffect, useState } from 'react'
import changelogMarkdown from '../../CHANGELOG.md?raw'
import { api } from '@/services/api'
import {
  buildDelta,
  compareVersions,
  parseChangelog,
  releasesBetween,
  type ChangelogRelease,
  type ReleaseDelta,
} from '@/lib/changelog'

export const WHATS_NEW_STORAGE_KEY = 'cylenivo.lastSeenVersion'

function readLastSeen(): string | null {
  try { return localStorage.getItem(WHATS_NEW_STORAGE_KEY) } catch { return null }
}

function writeLastSeen(version: string) {
  try { localStorage.setItem(WHATS_NEW_STORAGE_KEY, version) } catch { /* storage blocked: show again next start */ }
}

/**
 * What to show after an update, or null for nothing.
 *
 * - lastSeen === current: nothing new.
 * - lastSeen null: first start with this feature. With existing data it is an
 *   update from before v1.12, so show the current version alone (we don't know
 *   the old one). Without data it is a fresh install: nothing to show.
 * - Only pops up when the delta has Highlights or Added entries. Patch
 *   releases with "Updated bundled libraries" don't interrupt anyone.
 */
export function decideWhatsNew(
  releases: ChangelogRelease[],
  lastSeen: string | null,
  current: string,
  hasData: boolean,
): ReleaseDelta | null {
  if (lastSeen !== null && compareVersions(lastSeen, current) >= 0) return null
  if (lastSeen === null && !hasData) return null

  let from = lastSeen
  if (from === null) {
    const older = releasesBetween(releases, null, current).filter((r) => compareVersions(r.version, current) < 0)
    from = older[0]?.version ?? null
  }

  const delta = buildDelta(releases, from, current)
  const worthShowing =
    delta.highlights.length > 0 ||
    delta.releases.some((r) => r.sections.some((s) => s.title === 'Added'))
  return worthShowing ? delta : null
}

export function useWhatsNew(current: string = __APP_VERSION__) {
  const [delta, setDelta] = useState<ReleaseDelta | null>(null)

  useEffect(() => {
    const lastSeen = readLastSeen()
    if (lastSeen !== null && compareVersions(lastSeen, current) >= 0) return

    let cancelled = false
    const releases = parseChangelog(changelogMarkdown)
    const decide = (hasData: boolean) => {
      if (cancelled) return
      const d = decideWhatsNew(releases, lastSeen, current, hasData)
      if (d) setDelta(d)
      else writeLastSeen(current)
    }
    if (lastSeen === null) {
      api.imports.list().then((l) => decide(l.length > 0)).catch(() => decide(false))
    } else {
      decide(true)
    }
    return () => { cancelled = true }
  }, [current])

  function dismiss() {
    writeLastSeen(current)
    setDelta(null)
  }

  return { delta, dismiss, version: current }
}
