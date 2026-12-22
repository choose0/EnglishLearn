// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Calendar from './Calendar'

afterEach(cleanup)

test('첫 완료일 이후 안 한 날만 못 함, 오늘은 별도 표시', () => {
  const { container } = render(<Calendar done={['2026-12-10', '2026-12-12']} today="2026-12-15" />)
  const n = (c: string) => container.querySelectorAll(`.d.${c}`).length
  expect(n('done')).toBe(2)
  expect(n('miss')).toBe(3) // 11, 13, 14 (10일 이전은 해당 없음)
  expect(n('today')).toBe(1)
})
