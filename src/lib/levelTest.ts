import type { Level } from '../data/types'

export type TestResult = { level: Level; correct: boolean }

export function recommendLevel(results: TestResult[]): Level {
  let best: Level = 1
  for (const lv of [1, 2, 3, 4] as Level[]) {
    const rs = results.filter((r) => r.level === lv)
    if (!rs.length || rs.filter((r) => r.correct).length / rs.length < 0.7) break
    best = lv
  }
  return best
}
