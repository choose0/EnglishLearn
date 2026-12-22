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
// 첫 문제의 단어는 날짜 기반 무작위라, 화면의 문제 텍스트로 찾는다
const firstWord = () => allWords.find((w) => w.word === screen.getByRole('heading', { level: 2 }).textContent)!

function Harness({ init }: { init: AppState }) {
  const [s, setS] = useState(init)
  latest = s
  return <Session state={s} update={(fn) => setS(fn)} today={today} pickKind={() => 'choice'} onExit={() => {}} />
}

test('새 단어는 바로 퀴즈로 시작하고, 정답 시 카드·진행도·스트릭이 갱신된다', async () => {
  const s = defaultState()
  s.settings.newPerDay = 1
  render(<Harness init={s} />)
  const first = firstWord()
  await userEvent.click(screen.getByRole('button', { name: first.meaning }))
  expect(latest.cards[first.id]).toEqual({ id: first.id, stage: 1, due: '2026-12-24' })
  expect(latest.doneToday).toEqual({ date: today, newCount: 1, reviewCount: 0 })
  await userEvent.click(screen.getByText('다음'))
  expect(latest.streak).toEqual({ count: 1, last: today })
  expect(latest.done).toEqual([today])
})

test('헷갈려요 버튼으로 정답 전에 단어장에 담고, 다시 누르면 뺀다', async () => {
  const s = defaultState()
  s.settings.newPerDay = 1
  render(<Harness init={s} />)
  const first = firstWord()
  await userEvent.click(screen.getByText('헷갈려요'))
  expect(latest.saved).toEqual([first.id])
  await userEvent.click(screen.getByText('담았어요'))
  expect(latest.saved).toEqual([])
})

test('헷갈려요를 누르고 맞혀도 내일 다시 복습된다', async () => {
  const s = defaultState()
  s.settings.newPerDay = 1
  render(<Harness init={s} />)
  const first = firstWord()
  await userEvent.click(screen.getByText('헷갈려요'))
  await userEvent.click(screen.getByRole('button', { name: first.meaning }))
  expect(latest.cards[first.id]).toEqual({ id: first.id, stage: 0, due: '2026-12-24' })
})

test('틀린 카드는 큐 끝에 다시 나오고, SRS는 첫 시도만 반영된다', async () => {
  const s = defaultState()
  s.settings.newPerDay = 1
  render(<Harness init={s} />)
  const first = firstWord()
  const wrong = screen.getAllByRole('button').find((b) => b.textContent !== first.meaning && b.className === '')!
  await userEvent.click(wrong)
  expect(latest.cards[first.id].stage).toBe(0)
  expect(latest.saved).toEqual([first.id]) // 오답은 단어장에 자동 저장
  expect(screen.getByText(first.exampleKo)).toBeTruthy() // 오답 시 뜻·예문 표시
  await userEvent.click(screen.getByText('다음'))
  expect(screen.getByText('2 / 2')).toBeTruthy() // 재출제
  await userEvent.click(screen.getByRole('button', { name: first.meaning }))
  expect(latest.cards[first.id].stage).toBe(0) // 재시도 정답은 SRS 불변
  expect(latest.doneToday.newCount).toBe(1)
})
