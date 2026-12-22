// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { allWords } from '../data/words'
import { defaultState, type AppState } from '../lib/store'
import Session from './Session'

afterEach(cleanup)
const today = '2026-12-23'
let latest: AppState

function Harness({ init }: { init: AppState }) {
  const [s, setS] = useState(init)
  latest = s
  return <Session state={s} update={(fn) => setS(fn)} today={today} pickKind={() => 'choice'} onExit={() => {}} />
}

test('새 단어는 소개 후 퀴즈로 넘어가고, 정답 시 카드·진행도·스트릭이 갱신된다', async () => {
  const s = defaultState()
  s.settings.newPerDay = 1
  const first = allWords.filter((w) => w.level === 1)[0]
  render(<Harness init={s} />)
  expect(screen.getByText(first.example)).toBeTruthy() // 소개 화면: 예문 노출
  await userEvent.click(screen.getByText('퀴즈 시작'))
  await userEvent.click(screen.getByRole('button', { name: first.meaning }))
  expect(latest.cards[first.id]).toEqual({ id: first.id, stage: 1, due: '2026-12-24' })
  expect(latest.doneToday).toEqual({ date: today, newCount: 1, reviewCount: 0 })
  await userEvent.click(screen.getByText('다음'))
  expect(latest.streak).toEqual({ count: 1, last: today })
})
