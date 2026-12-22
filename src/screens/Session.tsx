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
  const [picked, setPicked] = useState('')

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
        <h2 className="prompt">{items.length ? '오늘 학습을 마쳤어요' : '오늘 할 것이 없어요'}</h2>
        <div className="foot"><button className="primary" onClick={onExit}>홈으로</button></div>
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
    setPicked('')
    setIntro(true)
    setI(i + 1)
  }

  if (item.isNew && intro) return <Intro word={word} onStart={() => setIntro(false)} />

  return (
    <main>
      <div className="top">
        <progress value={i} max={items.length} />
        <span className="muted">{i + 1} / {items.length}</span>
      </div>
      <section className="card">
        {quiz.kind === 'choice' ? (
          <h2 className="word" onClick={() => speak(word.word)}>{quiz.prompt}</h2>
        ) : (
          <h2 className={quiz.kind === 'cloze' ? 'cloze' : 'prompt'} onClick={() => result !== null && speak(word.word)}>{quiz.prompt}</h2>
        )}
        {quiz.kind === 'choice' ? (
          <div className="options">
            {quiz.options.map((o) => (
              <button
                key={o}
                className={result !== null ? (o === quiz.answer ? 'right' : o === picked ? 'wrong' : '') : ''}
                disabled={result !== null}
                onClick={() => { setPicked(o); submit(o) }}
              >{o}</button>
            ))}
          </div>
        ) : (
          <form className="answer" onSubmit={(e) => { e.preventDefault(); submit(input) }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} disabled={result !== null} autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false} />
            <button type="submit" className="primary" disabled={result !== null}>확인</button>
          </form>
        )}
        {result !== null && <p className={result ? 'fb ok' : 'fb bad'}>{result ? '정답!' : `오답 — 정답: ${quiz.answer}`}</p>}
      </section>
      <div className="foot">{result !== null && <button className="primary" onClick={next}>다음</button>}</div>
    </main>
  )
}

function Intro({ word, onStart }: { word: Word; onStart: () => void }) {
  return (
    <main>
      <p className="muted">새 단어</p>
      <section className="card">
        <h2 className="word" onClick={() => speak(word.word)}>{word.word}</h2>
        <p className="pos">{word.pos}</p>
        <p className="meaning">{word.meaning}</p>
        <p className="ex">{word.example}</p>
        <p className="exko">{word.exampleKo}</p>
        <p className="muted">단어를 누르면 발음이 나와요</p>
      </section>
      <div className="foot"><button className="primary" onClick={onStart}>퀴즈 시작</button></div>
    </main>
  )
}
