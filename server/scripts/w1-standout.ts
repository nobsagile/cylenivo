/**
 * W1 (docs/SIMPLIFY.md): run the "stands out" rules on real data, four-bucket logic.
 * Read-only analysis. Run against a COPY of the app DB:
 *   DB_PATH=/path/to/copy.db bun scripts/w1-standout.ts [weeks=12] [detailWeeks=4]
 *
 * Buckets are guessed from status names (Jira categories are not imported yet).
 * Cycle: first entry into any Doing status → last entry into Done.
 * Completed = current status is Done. Obsolete tickets count nowhere.
 * Rework = backward move inside Doing (status_order index), or Done → Doing.
 * Baseline per window = tickets completed in the 26 weeks before the window.
 */
import { db } from '../src/db/index.js'
import { importSessions } from '../src/db/schema.js'
import { loadImportContext } from '../src/lib/context.js'
import { calculateTimeInStatus } from '../src/analyzers/timeInStatus.js'
import { sortTransitions } from '../src/analyzers/utils.js'

const WEEKS = Number(process.argv[2] ?? 12)
const DETAIL_WEEKS = Number(process.argv[3] ?? 4)
const DAY = 86400_000
const BASE_WEEKS = 26

const DOING = ['Preparation', 'Ready For Development', 'Development', 'Customer Feedback', 'Ready for Release',
  'Concept', 'PM QA', 'In Progress', 'QA', 'Customer QA', 'ONHOLD', 'Development Onhold', 'Spezifikation LF', 'Spezifikation Kunde']
const DONE = ['Done', 'Released']
const OBSOLETE = ['OBSOLET']
const bucket = (s: string) => DOING.includes(s) ? 'doing' : DONE.includes(s) ? 'done' : OBSOLETE.includes(s) ? 'obsolete' : 'todo'

const pct = (vals: number[], p: number) => {
  if (!vals.length) return null
  const s = [...vals].sort((a, b) => a - b)
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((s.length * p) / 100) - 1))]
}

interface Fact { key: string; title: string; ct: number; doneAt: Date; back: string[]; tis: Record<string, number> }
interface Variant { name: string; ctPct: number; minBack: number; stFactor: number; stMin: number }
const VARIANTS: Variant[] = [
  { name: 'A P85|back1|st>P85s&2d', ctPct: 85, minBack: 1, stFactor: 1, stMin: 2 },
  { name: 'B P85|back1|st>2xP85s&3d', ctPct: 85, minBack: 1, stFactor: 2, stMin: 3 },
  { name: 'C P90|back2|st>2xP85s&3d', ctPct: 90, minBack: 2, stFactor: 2, stMin: 3 },
  { name: 'D P85|back1 (no st)', ctPct: 85, minBack: 1, stFactor: Infinity, stMin: 0 },
]
const DETAIL_VARIANT = Number(process.env.VARIANT ?? 1)

const now = new Date()
const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))

const imports = await db.select().from(importSessions)
const detail: string[] = []
const grand = VARIANTS.map(() => 0)
let grandDone = 0

for (const imp of imports) {
  const ctx = await loadImportContext(imp.id)
  if (!ctx) continue
  const order = ctx.config.status_order
  const facts: Fact[] = []
  let obsolete = 0

  for (const t of ctx.tickets) {
    const trs = sortTransitions(t.transitions)
    if (!trs.length) continue
    const cur = trs[trs.length - 1].to_status
    if (bucket(cur) === 'obsolete') { obsolete++; continue }
    if (bucket(cur) !== 'done') continue
    const startIdx = trs.findIndex(tr => bucket(tr.to_status) === 'doing')
    if (startIdx === -1) continue // never in Doing: skipped straight to Done
    let endIdx = -1
    for (let i = trs.length - 1; i >= 0; i--) if (bucket(trs[i].to_status) === 'done') { endIdx = i; break }
    // walk back to the first Done of the final Done stretch (Done → Released stays one stretch)
    while (endIdx > 0 && bucket(trs[endIdx - 1].to_status) === 'done') endIdx--
    if (endIdx <= startIdx) continue
    const start = new Date(trs[startIdx].transitioned_at)
    const end = new Date(trs[endIdx].transitioned_at)
    const win = trs.slice(startIdx, endIdx + 1)
    const back: string[] = []
    for (const tr of win) {
      if (!tr.from_status) continue
      const fb = bucket(tr.from_status), tb = bucket(tr.to_status)
      if (fb === 'done' && tb === 'doing') { back.push(`${tr.from_status}→${tr.to_status}`); continue }
      if (fb !== 'doing' || tb !== 'doing') continue
      const fi = order.indexOf(tr.from_status), ti = order.indexOf(tr.to_status)
      if (fi !== -1 && ti !== -1 && ti < fi) back.push(`${tr.from_status}→${tr.to_status}`)
    }
    facts.push({
      key: t.external_id, title: t.title, ct: (end.getTime() - start.getTime()) / DAY, doneAt: end, back,
      tis: calculateTimeInStatus(win, DOING),
    })
  }

  console.log(`\n=== ${imp.project_key}  (${facts.length} completed, ${obsolete} obsolete)`)
  console.log(`week of     done | ${VARIANTS.map(v => v.name.padEnd(24)).join(' | ')}`)
  const tot = VARIANTS.map(() => ({ f: 0, c: 0, b: 0, s: 0 }))
  let totalDone = 0

  for (let w = WEEKS; w >= 1; w--) {
    const from = new Date(monday.getTime() - w * 7 * DAY)
    const to = new Date(from.getTime() + 7 * DAY)
    const base = facts.filter(f => f.doneAt < from && f.doneAt >= new Date(from.getTime() - BASE_WEEKS * 7 * DAY))
    const inWin = facts.filter(f => f.doneAt >= from && f.doneAt < to)
    totalDone += inWin.length
    const p85s: Record<string, number> = {}
    for (const s of DOING) {
      const vals = base.map(f => f.tis[s]).filter(v => v > 0)
      p85s[s] = vals.length >= 5 ? pct(vals, 85)! : Infinity
    }
    const cts = base.map(f => f.ct)
    const cells = VARIANTS.map((v, vi) => {
      const p = base.length >= 10 ? pct(cts, v.ctPct)! : Infinity
      let n = 0, c = 0, b = 0, s = 0
      const hits: { f: Fact; why: string[] }[] = []
      for (const f of inWin) {
        const why: string[] = []
        if (f.ct > p) { c++; why.push(`ct ${f.ct.toFixed(1)}d>P${v.ctPct} ${p.toFixed(1)}`) }
        if (f.back.length >= v.minBack) { b++; why.push(`back ${f.back.length}: ${f.back.join(', ')}`) }
        const long = DOING.filter(st => f.tis[st] > p85s[st] * v.stFactor && f.tis[st] > v.stMin)
        if (long.length) { s++; why.push(`long ${long.map(st => `${st} ${f.tis[st].toFixed(1)}d (P85 ${p85s[st].toFixed(1)})`).join(', ')}`) }
        if (why.length) { n++; hits.push({ f, why }) }
      }
      if (vi === DETAIL_VARIANT && w <= DETAIL_WEEKS) {
        for (const f of inWin) {
          const h = hits.find(x => x.f === f)
          detail.push(`${h ? '!' : ' '} ${imp.project_key.padEnd(6)} ${from.toISOString().slice(5, 10)} ${f.key.padEnd(12)} ${f.ct.toFixed(1).padStart(5)}d  ${h ? h.why.join(' | ') : ''}  « ${f.title.slice(0, 45)}`)
        }
      }
      tot[vi].f += n; tot[vi].c += c; tot[vi].b += b; tot[vi].s += s
      return `${String(n).padStart(2)} (c${c} b${b} s${s})`.padEnd(24)
    })
    console.log(`${from.toISOString().slice(0, 10)} ${String(inWin.length).padStart(4)} | ${cells.join(' | ')}`)
  }
  console.log(`TOTAL      ${String(totalDone).padStart(4)} | ${tot.map(t => `${String(t.f).padStart(2)} (c${t.c} b${t.b} s${t.s})`.padEnd(24)).join(' | ')}`)
  grandDone += totalDone
  tot.forEach((t, i) => grand[i] += t.f)
}

console.log(`\n=== ALL projects: ${grandDone} done in ${WEEKS} weeks`)
VARIANTS.forEach((v, i) => console.log(`${v.name.padEnd(26)} ${grand[i]} flagged (${Math.round(grand[i] / grandDone * 100)}%)`))
console.log(`\n=== Last ${DETAIL_WEEKS} weeks, variant ${VARIANTS[DETAIL_VARIANT].name}  (! = flagged)`)
for (const l of detail) console.log(l)
