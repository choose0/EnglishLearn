import { describe, expect, test } from 'vitest'
import type { Word } from '../data/types'
import { isCorrect, makeQuiz } from './quiz'

const w = (word: string, meaning: string, example = `I like the ${word} a lot.`): Word => ({
  id: word, word, pos: '명사', meaning, example, exampleKo: '', level: 1,
})
const pool = [w('apple', '사과'), w('river', '강'), w('ticket', '표'), w('weather', '날씨'), w('visit', '방문하다')]

describe('quiz', () => {
  test('choice: 보기 4개, 정답 포함, 중복 없음', () => {
    const q = makeQuiz(pool[0], 'choice', pool)
    if (q.kind !== 'choice') throw new Error()
    expect(q.options).toHaveLength(4)
    expect(q.options).toContain('사과')
    expect(new Set(q.options).size).toBe(4)
    expect(q.answer).toBe('사과')
  })
  test('choice: 풀이 부족하면 가능한 만큼', () => {
    const q = makeQuiz(pool[0], 'choice', [pool[0], pool[1]])
    if (q.kind !== 'choice') throw new Error()
    expect(q.options.sort()).toEqual(['강', '사과'])
  })
  test('choice: 정답과 같은 뜻의 다른 단어는 보기에서 제외', () => {
    const twin = [w('big', '큰'), w('large', '큰'), w('tiny', '작은')]
    const q = makeQuiz(twin[0], 'choice', twin)
    if (q.kind !== 'choice') throw new Error()
    expect(q.options.filter((o) => o === '큰')).toHaveLength(1)
  })
  test('spell: 대소문자와 앞뒤 공백 무시', () => {
    const q = makeQuiz(pool[0], 'spell', pool)
    expect(isCorrect(q, ' Apple ')).toBe(true)
    expect(isCorrect(q, 'appel')).toBe(false)
  })
  test('cloze: 활용형도 ____로 치환, 정답은 원형', () => {
    const q = makeQuiz(w('visit', '방문하다', 'She Visits her aunt often.'), 'cloze', pool)
    expect(q.prompt).toBe('She ____ her aunt often.')
    expect(q.answer).toBe('visit')
    expect(isCorrect(q, 'VISIT')).toBe(true)
  })
})
