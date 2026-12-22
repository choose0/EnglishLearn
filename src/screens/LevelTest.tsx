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
        <h2>추천 단계: {rec}단계</h2>
        <button onClick={() => onDone(rec)}>이 단계로 시작</button>
      </main>
    )
  }
  const { level, quiz } = quizzes[i]
  if (quiz.kind !== 'choice') return null
  return (
    <main>
      <p>레벨 테스트 {i + 1} / {quizzes.length}</p>
      <h2>{quiz.prompt}</h2>
      {quiz.options.map((o) => (
        <button key={o} onClick={() => { setResults([...results, { level, correct: o === quiz.answer }]); setI(i + 1) }}>{o}</button>
      ))}
      <button onClick={() => onDone(null)}>건너뛰기</button>
    </main>
  )
}
