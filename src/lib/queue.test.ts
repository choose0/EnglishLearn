import { describe, expect, test } from 'vitest'
import type { Word } from '../data/types'
import { buildQueue } from './queue'
import { defaultState } from './store'

const today = '2026-12-23'
const byIds = (...ids: string[]): Word[] => ids.map((id) => ({ id, word: 'x', pos: '', meaning: '', example: '', exampleKo: '', level: 1 }))
const mk = (n: number, level: 1 | 2 = 1): Word[] =>
  Array.from({ length: n }, (_, i) => ({ id: `w${level}-${i}`, word: 'x', pos: '', meaning: '', example: '', exampleKo: '', level }))

describe('buildQueue', () => {
  test('데이터에서 빠진 단어의 옛 복습 기록은 큐에 넣지 않는다', () => {
    const s = defaultState()
    s.cards = { gone: { id: 'gone', stage: 1, due: '2026-12-01' }, a: { id: 'a', stage: 1, due: '2026-12-01' } }
    expect(buildQueue(s, byIds('a'), today).review).toEqual(['a'])
  })
  test('복습은 due<=today, 오래된 due부터 reviewCap만큼', () => {
    const s = defaultState()
    s.settings.reviewCap = 2
    s.cards = {
      a: { id: 'a', stage: 1, due: '2026-12-22' },
      b: { id: 'b', stage: 1, due: '2026-12-10' },
      c: { id: 'c', stage: 1, due: '2026-12-20' },
      d: { id: 'd', stage: 1, due: '2026-12-24' },
    }
    expect(buildQueue(s, byIds('a', 'b', 'c', 'd'), today).review).toEqual(['b', 'c'])
  })
  test('오늘 이미 한 복습 수만큼 한도에서 뺀다', () => {
    const s = defaultState()
    s.settings.reviewCap = 2
    s.doneToday = { date: today, newCount: 0, reviewCount: 1 }
    s.cards = { a: { id: 'a', stage: 1, due: '2026-12-22' }, b: { id: 'b', stage: 1, due: '2026-12-21' } }
    expect(buildQueue(s, byIds('a', 'b', 'c', 'd'), today).review).toEqual(['b'])
  })
  test('어제 기록(doneToday.date != today)은 무시한다', () => {
    const s = defaultState()
    s.settings.newPerDay = 3
    s.doneToday = { date: '2026-12-22', newCount: 3, reviewCount: 0 }
    expect(buildQueue(s, mk(5), today).fresh).toHaveLength(3)
  })
  test('새 단어는 전 단어 중 cards에 없는 것만 남은 한도만큼, 같은 날엔 같은 순서', () => {
    const s = defaultState()
    s.settings.newPerDay = 3
    s.doneToday = { date: today, newCount: 1, reviewCount: 0 }
    s.cards = { 'w1-0': { id: 'w1-0', stage: 0, due: today } }
    const words = [...mk(5), ...mk(5, 2)]
    const f = buildQueue(s, words, today).fresh
    expect(f).toHaveLength(2)
    expect(f).not.toContain('w1-0')
    expect(buildQueue(s, words, today).fresh).toEqual(f)
    expect(buildQueue(s, words, '2026-12-24').fresh).not.toEqual(f)
  })
  test('남은 한도가 0이면 빈 배열, 소진 시 있는 만큼만', () => {
    const s = defaultState()
    s.settings.newPerDay = 10
    expect(buildQueue(s, mk(2), today).fresh).toHaveLength(2)
    s.doneToday = { date: today, newCount: 10, reviewCount: 0 }
    expect(buildQueue(s, mk(2), today).fresh).toEqual([])
  })
})
