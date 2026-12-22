import { useMemo, useState } from 'react'
import { allWords, wordById } from '../data/words'
import type { Word } from '../data/types'
import { buildQueue } from '../lib/queue'
import { isCorrect, makeQuiz, type Quiz } from '../lib/quiz'
import { answer, type Card } from '../lib/srs'
import type { AppState } from '../lib/store'
import { bumpStreak } from '../lib/streak'
import { speak } from '../lib/tts'

type Props = {
  state: AppState
  update: (fn: (s: AppState) => AppState) => void
  today: string
  onExit: () => void
  pickKind?: () => Quiz['kind']
}

const KINDS: Quiz['kind'][] = ['choice', 'spell', 'cloze']
const randomKind = () => KINDS[Math.floor(Math.random() * KINDS.length)]

export default function Session({ state, update, today, onExit, pickKind = randomKind }: Props) {
  // 세션 시작 시점의 큐를 고정 (진행 중 상태가 바뀌어도 목록이 흔들리지 않게)
  const items = useMemo(() => {
    const q = buildQueue(state, allWords, today)
    return [...q.review.map((id) => ({ id, isNew: false })), ...q.fresh.map((id) => ({ id, isNew: true }))]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [i, setI] = useState(0)
  const [intro, setIntro] = useState(true)
  const [result, setResult] = useState<boolean | null>(null)
  const [input, setInput] = useState('')

  const item = items[i]
  const word = item && wordById(item.id)
  const quiz = useMemo(
    () => (word ? makeQuiz(word, pickKind(), allWords.filter((w) => w.level === word.level)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i],
  )

  if (!item || !word || !quiz) {
    return (
      <main>
        <h2>{items.length ? '오늘 학습 완료! 🎉' : '오늘 할 것이 없어요'}</h2>
        <button onClick={onExit}>홈으로</button>
      </main>
    )
  }

  const submit = (value: string) => {
    if (result !== null) return
    const ok = isCorrect(quiz, value)
    setResult(ok)
    update((s) => {
      const prev: Card = s.cards[word.id] ?? { id: word.id, stage: 0, due: today }
      const d = s.doneToday.date === today ? s.doneToday : { date: today, newCount: 0, reviewCount: 0 }
      return {
        ...s,
        cards: { ...s.cards, [word.id]: answer(prev, ok, today) },
        doneToday: {
          date: today,
          newCount: d.newCount + (item.isNew ? 1 : 0),
          reviewCount: d.reviewCount + (item.isNew ? 0 : 1),
        },
      }
    })
  }

  const next = () => {
    if (i + 1 >= items.length) update((s) => ({ ...s, streak: bumpStreak(s.streak, today) }))
    setResult(null)
    setInput('')
    setIntro(true)
    setI(i + 1)
  }

  if (item.isNew && intro) return <Intro word={word} onStart={() => setIntro(false)} />

  return (
    <main>
      <p>{i + 1} / {items.length}</p>
      <h2 onClick={() => (quiz.kind === 'choice' || result !== null) && speak(word.word)}>{quiz.prompt}</h2>
      {quiz.kind === 'choice' ? (
        quiz.options.map((o) => (
          <button key={o} disabled={result !== null} onClick={() => submit(o)}>{o}</button>
        ))
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); submit(input) }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} disabled={result !== null} autoFocus />
          <button type="submit" disabled={result !== null}>확인</button>
        </form>
      )}
      {result !== null && (
        <>
          <p>{result ? '정답!' : `오답 — 정답: ${quiz.answer}`}</p>
          <button onClick={next}>다음</button>
        </>
      )}
    </main>
  )
}

function Intro({ word, onStart }: { word: Word; onStart: () => void }) {
  return (
    <main>
      <h2 onClick={() => speak(word.word)}>{word.word} 🔊</h2>
      <p>{word.pos} · {word.meaning}</p>
      <p>{word.example}</p>
      <p>{word.exampleKo}</p>
      <button onClick={onStart}>퀴즈 시작</button>
    </main>
  )
}
