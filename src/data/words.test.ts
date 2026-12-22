import { describe, expect, test } from 'vitest'
import { allWords, wordById, wordsByLevel } from './words'

describe('words data', () => {
  test('모든 단어에 필수 필드가 있다', () => {
    for (const w of allWords) {
      for (const k of ['id', 'word', 'pos', 'meaning', 'example', 'exampleKo'] as const) {
        expect(w[k], `${w.id}.${k}`).toBeTruthy()
      }
      expect([1, 2, 3, 4]).toContain(w.level)
    }
  })
  test('id 중복이 없다', () => {
    expect(new Set(allWords.map((w) => w.id)).size).toBe(allWords.length)
  })
  test('단어(대소문자 무시)가 단계 간에도 중복되지 않는다', () => {
    const words = allWords.map((w) => w.word.toLowerCase())
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([])
  })
  test('예문에 단어가 (대소문자 무시) 포함된다', () => {
    for (const w of allWords) {
      expect(w.example.toLowerCase(), w.id).toContain(w.word.toLowerCase())
    }
  })
  test('각 level에 1개 이상 있고 wordById가 동작한다', () => {
    for (const l of [1, 2, 3, 4] as const) expect(wordsByLevel(l).length).toBeGreaterThan(0)
    expect(wordById(allWords[0].id)).toBe(allWords[0])
    expect(wordById('nope')).toBeUndefined()
  })
})
