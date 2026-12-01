#!/usr/bin/env node
// Prints the release body for a version, built from CHANGELOG.md.
// The body carries the last RELEASE_BODY_VERSIONS versions, so the update
// dialog can show everything a user missed when they skipped updates.
//
// Usage: node scripts/release-notes.js 1.12.0
// Fails if CHANGELOG.md has no entries for that version, or if [Unreleased]
// still holds entries (they would silently miss the release).

import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import {
  parseChangelog,
  releasesBetween,
  renderReleases,
  RELEASE_BODY_VERSIONS,
} from '../src/lib/changelog.ts'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const version = (process.argv[2] ?? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version).replace(/^v/, '')

const releases = parseChangelog(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'))

function fail(msg) {
  console.error(`::error::${msg}`)
  process.exit(1)
}

const current = releases.find((r) => r.version === version)
if (!current || current.sections.length === 0) {
  fail(`CHANGELOG.md has no entries for ${version}. Rename "## [Unreleased]" to "## [${version}] - YYYY-MM-DD" before tagging.`)
}

const unreleased = releases.find((r) => r.version.toLowerCase() === 'unreleased')
if (unreleased && unreleased.sections.length > 0) {
  fail(`CHANGELOG.md still has entries under [Unreleased]. Move them into [${version}] before tagging.`)
}

const body = renderReleases(releasesBetween(releases, null, version).slice(0, RELEASE_BODY_VERSIONS))
console.log(`${body}\n\nFull changelog: https://github.com/nobsagile/cylenivo/blob/master/CHANGELOG.md`)
