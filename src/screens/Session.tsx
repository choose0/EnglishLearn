import { useEffect, useMemo, useState } from 'react'
import { allWords, wordById } from '../data/words'
import type { Word } from '../data/types'
import { buildQueue } from '../lib/queue'
import { isCorrect, makeQuiz, type Quiz } from '../lib/quiz'
import { answer, type Card } from '../lib/srs'
import { toggleSaved, type AppState } from '../lib/store'
import { bumpStreak } from '../lib/streak'
import { speak } from '../lib/tts'

type Props = {
  state: AppState
  update: (fn: (s: AppState) => AppState) => void
  today: string
  onExit: () => void
  pickKind?: () => Quiz['kind']
}

const KIND_LABEL = { choice: '뜻 고르기', spell: '스펠링', cloze: '빈칸 채우기' }
const KINDS: Quiz['kind'][] = ['choice', 'spell', 'cloze']
const randomKind = () => KINDS[Math.floor(Math.random() * KINDS.length)]

export default function Session({ state, update, today, onExit, pickKind = randomKind }: Props) {
  // 세션 시작 시점의 큐를 고정 (진행 중 상태가 바뀌어도 목록이 흔들리지 않게)
  // 틀린 카드는 retry로 큐 끝에 다시 붙는다 (SRS·진행도는 첫 시도만 반영)
  type Item = { id: string; isNew: boolean; retry?: boolean }
  const [items, setItems] = useState<Item[]>(() => {
    const q = buildQueue(state, allWords, today)
    return [...q.review.map((id) => ({ id, isNew: false })), ...q.fresh.map((id) => ({ id, isNew: true }))]
  })
  const [stat, setStat] = useState({ n: 0, ok: 0, wrong: [] as string[] })
  const [i, setI] = useState(0)
  const [intro, setIntro] = useState(true)
  const [result, setResult] = useState<boolean | null>(null)
  const [input, setInput] = useState('')
  const [picked, setPicked] = useState('')

  const item = items[i]
  const word = item && wordById(item.id)
  const quiz = useMemo(
    () => (word ? makeQuiz(word, item.isNew ? 'choice' : pickKind(), allWords.filter((w) => w.level === word.level)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i],
  )

  const next = () => {
    if (i + 1 >= items.length) update((s) => ({ ...s, streak: bumpStreak(s.streak, today) }))
    setResult(null)
    setInput('')
    setPicked('')
    setIntro(true)
    setI(i + 1)
  }
  // 정답이면 잠깐 보여주고 자동으로 다음 문제로
  useEffect(() => {
    if (result !== true) return
    const t = setTimeout(next, 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, i])

  if (!item || !word || !quiz) {
    const pct = stat.n ? Math.round((stat.ok / stat.n) * 100) : 0
    return (
      <main>
        <h2 className="title">{items.length ? '오늘 학습 끝!' : '오늘 할 것이 없어요'}</h2>
        {stat.n > 0 && (
          <section className="result">
            <div className="big">{pct}%</div>
            <p className="muted">첫 시도 {stat.n}문제 중 {stat.ok}개 정답</p>
            {stat.wrong.length > 0 && (
              <>
                <p className="gh">틀린 단어</p>
                {stat.wrong.map((id) => <p key={id} className="wrow"><b>{wordById(id)?.word}</b><span>{wordById(id)?.meaning}</span></p>)}
              </>
            )}
          </section>
        )}
        <div className="foot"><button className="primary" onClick={onExit}>홈으로</button></div>
      </main>
    )
  }

  const submit = (value: string) => {
    if (result !== null) return
    const ok = isCorrect(quiz, value)
    setResult(ok)
    if (!ok) speak(word.word)
    navigator.vibrate?.(ok ? 15 : [40, 40, 40])
    if (item.retry) { if (!ok) setItems((a) => [...a, { id: item.id, isNew: false, retry: true }]); return }
    setStat((t) => ({ n: t.n + 1, ok: t.ok + (ok ? 1 : 0), wrong: ok ? t.wrong : [...t.wrong, word.id] }))
    if (!ok) setItems((a) => [...a, { id: item.id, isNew: false, retry: true }])
    update((s0) => {
      const s = ok ? s0 : toggleSaved(s0, word.id, true) // 틀리면 단어장에 자동 저장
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

  if (item.isNew && intro) return <Intro word={word} onStart={() => setIntro(false)} onExit={onExit} />

  return (
    <main className="session">
      <div className="top">
        <button className="x" onClick={onExit} aria-label="학습 종료">×</button>
        <progress value={i} max={items.length} />
        <span className="muted">{i + 1} / {items.length}</span>
        <button className="save" onClick={() => update((s) => toggleSaved(s, word.id))}>{state.saved.includes(word.id) ? '담았어요' : '헷갈려요'}</button>
      </div>
      <section className="q">
        <p className="muted">{item.retry ? '다시 도전' : KIND_LABEL[quiz.kind]}</p>
        {quiz.kind === 'choice' ? (
          <h2 className="hw" onClick={() => speak(word.word)}>{quiz.prompt}</h2>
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
            <input value={input} onChange={(e) => setInput(e.target.value)} disabled={result !== null} autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="영어로 입력" />
            <button type="submit" className="primary" disabled={result !== null || !input.trim()}>확인</button>
          </form>
        )}
      </section>
      {result !== null && (
        <div className={`fb ${result ? 'ok' : 'bad'}`} role="status">
          <h3>{result ? '정답' : '오답'}</h3>
          {result ? (
            <p><b>{word.word}</b> = {word.meaning}</p>
          ) : (
            <>
              <p><b>{word.word}</b> = {word.meaning}</p>
              <p className="ex">{word.example}</p>
              <p className="exko">{word.exampleKo}</p>
            </>
          )}
          <button className="primary" onClick={next}>다음</button>
        </div>
      )}
    </main>
  )
}

function Intro({ word, onStart, onExit }: { word: Word; onStart: () => void; onExit: () => void }) {
  useEffect(() => { speak(word.word) }, [word.word])
  return (
    <main className="session">
      <div className="top"><button className="x" onClick={onExit} aria-label="학습 종료">×</button><span className="muted">새 단어</span></div>
      <section className="q">
        <div className="wordline"><h2 className="hw">{word.word}</h2><button className="spk" onClick={() => speak(word.word)} aria-label="발음 듣기" /></div>
        <p className="pos">{word.pos}</p>
        <p className="meaning">{word.meaning}</p>
        <p className="ex">{word.example}</p>
        <p className="exko">{word.exampleKo}</p>
      </section>
      <div className="foot"><button className="primary" onClick={onStart}>퀴즈 시작</button></div>
    </main>
  )
}
