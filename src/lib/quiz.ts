import type { Word } from '../data/types'

export type Quiz =
  | { kind: 'choice'; prompt: string; options: string[]; answer: string }
  | { kind: 'spell'; prompt: string; answer: string }
  | { kind: 'cloze'; prompt: string; answer: string }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function shuffle<T>(a: T[], rand: () => number): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export function makeQuiz(word: Word, kind: Quiz['kind'], pool: Word[], rand: () => number = Math.random): Quiz {
  if (kind === 'choice') {
    const wrong = [...new Set(pool.filter((p) => p.meaning !== word.meaning).map((p) => p.meaning))]
    return {
      kind,
      prompt: word.word,
      options: shuffle([word.meaning, ...shuffle(wrong, rand).slice(0, 3)], rand),
      answer: word.meaning,
    }
  }
  if (kind === 'spell') return { kind, prompt: `${word.meaning} (${word.pos})`, answer: word.word }
  // 활용형(visits 등)은 어간 뒤 \w*까지 함께 치환, 못 찾으면 부분 문자열로 대체
  const stem = new RegExp(`\\b${esc(word.word)}\\w*`, 'i')
  const any = new RegExp(esc(word.word), 'i')
  return { kind, prompt: word.example.replace(stem.test(word.example) ? stem : any, '____'), answer: word.word }
}

export const isCorrect = (quiz: Quiz, input: string): boolean =>
  input.trim().toLowerCase() === quiz.answer.trim().toLowerCase()
