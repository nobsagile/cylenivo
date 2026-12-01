import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'fs'
import { join, relative } from 'path'

/**
 * Guard for docs/STYLEGUIDE.md. Font sizes come from the type scale in
 * src/index.css, so one token change resizes the whole app. Before the scale
 * existed, 42 places had hard-coded text-[8px] to text-[11px] and 26 charts
 * had fontSize: 10/11: text stayed tiny no matter what the tokens said.
 */

const SRC = join(__dirname, '..')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

function offenders(pattern: RegExp): string[] {
  return sourceFiles(SRC).flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, i) => (pattern.test(line) ? [`${relative(SRC, file)}:${i + 1}  ${line.trim()}`] : [])),
  )
}

describe('typography (docs/STYLEGUIDE.md)', () => {
  it('uses no arbitrary Tailwind font sizes like text-[10px]', () => {
    expect(offenders(/\btext-\[\d+(\.\d+)?(px|rem|em)\]/)).toEqual([])
  })

  it('takes chart font sizes from src/lib/chartTheme.ts, not literals', () => {
    expect(offenders(/fontSize:\s*\d/)).toEqual([])
  })
})
