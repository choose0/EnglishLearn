import { describe, expect, test } from 'vitest'
import { bumpStreak } from './streak'

describe('bumpStreak', () => {
  test('어제까지 이어졌으면 +1', () => {
    expect(bumpStreak({ count: 3, last: '2026-12-22' }, '2026-12-23')).toEqual({ count: 4, last: '2026-12-23' })
  })
  test('오늘 이미 갱신했으면 유지', () => {
    expect(bumpStreak({ count: 3, last: '2026-12-23' }, '2026-12-23')).toEqual({ count: 3, last: '2026-12-23' })
  })
  test('하루 이상 건너뛰면 1로 리셋', () => {
    expect(bumpStreak({ count: 9, last: '2026-12-20' }, '2026-12-23')).toEqual({ count: 1, last: '2026-12-23' })
  })
  test('첫 학습은 1', () => {
    expect(bumpStreak({ count: 0, last: '' }, '2026-12-23')).toEqual({ count: 1, last: '2026-12-23' })
  })
  test('연말 경계에서도 이어진다', () => {
    expect(bumpStreak({ count: 2, last: '2026-12-31' }, '2027-01-01').count).toBe(3)
  })
})
