import { describe, expect, test } from 'vitest'
import { addDays, answer, type Card } from './srs'

const today = '2026-12-23'

describe('srs', () => {
  test('정답이면 stage+1, due는 today+INTERVALS[기존 stage]', () => {
    const c = answer({ id: 'a', stage: 0, due: today }, true, today)
    expect(c.stage).toBe(1)
    expect(c.due).toBe(addDays(today, 1))
  })
  test('stage 1 정답이면 3일 후', () => {
    const c = answer({ id: 'a', stage: 1, due: today }, true, today)
    expect(c).toEqual<Card>({ id: 'a', stage: 2, due: addDays(today, 3) })
  })
  test('마지막 단계에서 정답이면 stage 유지, 30일 후', () => {
    const c = answer({ id: 'a', stage: 4, due: today }, true, today)
    expect(c.stage).toBe(4)
    expect(c.due).toBe(addDays(today, 30))
  })
  test('오답이면 stage 0, 내일', () => {
    const c = answer({ id: 'a', stage: 3, due: today }, false, today)
    expect(c).toEqual<Card>({ id: 'a', stage: 0, due: '2026-12-24' })
  })
  test('addDays는 연도 경계를 넘는다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})
