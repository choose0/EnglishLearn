import { useMemo, useState } from 'react'
import type { Level } from '../data/types'
import { allWords, wordsByLevel } from '../data/words'
import { recommendLevel, type TestResult } from '../lib/levelTest'
import { makeQuiz } from '../lib/quiz'

const PER_LEVEL = 5

export default function LevelTest({ onDone }: { onDone: (level: Level | null) => void }) {
  const quizzes = useMemo(
    () =>
      ([1, 2, 3, 4] as Level[]).flatMap((level) =>
        [...wordsByLevel(level)]
          .sort(() => Math.random() - 0.5)
          .slice(0, PER_LEVEL)
          .map((w) => ({ level, quiz: makeQuiz(w, 'choice', allWords.filter((p) => p.level === level)) })),
      ),
    [],
  )
  const [i, setI] = useState(0)
  const [results, setResults] = useState<TestResult[]>([])

  if (i >= quizzes.length) {
    const rec = recommendLevel(results)
    return (
      <main>
        <p className="muted">레벨 테스트 결과</p>
        <section className="card"><h2 className="prompt">추천 단계는 {rec}단계예요</h2></section>
        <div className="foot"><button className="primary" onClick={() => onDone(rec)}>이 단계로 시작</button></div>
      </main>
    )
  }
  const { level, quiz } = quizzes[i]
  if (quiz.kind !== 'choice') return null
  return (
    <main>
      <div className="top">
        <progress value={i} max={quizzes.length} />
        <span className="muted">{i + 1} / {quizzes.length}</span>
      </div>
      <section className="card">
        <h2 className="word">{quiz.prompt}</h2>
        <div className="options">
          {quiz.options.map((o) => (
            <button key={o} onClick={() => { setResults([...results, { level, correct: o === quiz.answer }]); setI(i + 1) }}>{o}</button>
          ))}
        </div>
      </section>
      <div className="foot"><button className="ghost" onClick={() => onDone(null)}>건너뛰기</button></div>
    </main>
  )
}
