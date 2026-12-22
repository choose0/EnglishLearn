import { expect, test } from 'vitest'
import { recommendLevel } from './levelTest'

const r = (level: 1 | 2 | 3 | 4, correct: number, total = 5) =>
  Array.from({ length: total }, (_, i) => ({ level, correct: i < correct }))

test('정답률 70% 이상인 연속 최고 단계를 반환', () => {
  expect(recommendLevel([...r(1, 5), ...r(2, 4), ...r(3, 2), ...r(4, 5)])).toBe(2)
})
test('1단계도 미달이면 1', () => {
  expect(recommendLevel([...r(1, 2), ...r(2, 5)])).toBe(1)
})
test('전부 통과하면 4', () => {
  expect(recommendLevel([...r(1, 5), ...r(2, 5), ...r(3, 4), ...r(4, 4)])).toBe(4)
})
test('경계: 5문항 중 3개(0.6)는 미달, 4개(0.8)는 통과', () => {
  expect(recommendLevel(r(1, 3))).toBe(1)
  expect(recommendLevel([...r(1, 4), ...r(2, 3)])).toBe(1)
})
