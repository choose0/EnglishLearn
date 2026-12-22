import { describe, expect, test } from 'vitest'
import { defaultState, exportBackup, parseBackup } from './store'

const sample = () => ({
  ...defaultState(),
  cards: { a: { id: 'a', stage: 2, due: '2026-12-30' } },
  streak: { count: 5, last: '2026-12-23' },
})

describe('backup', () => {
  test('왕복해도 원본과 동일', () => {
    const s = sample()
    expect(parseBackup(exportBackup(s))).toEqual(s)
  })
  test('잘못된 JSON이면 throw', () => {
    expect(() => parseBackup('not json')).toThrow()
  })
  test('필드가 빠지면 throw', () => {
    const o = JSON.parse(exportBackup(sample()))
    delete o.state.settings
    expect(() => parseBackup(JSON.stringify(o))).toThrow()
  })
  test('카드 값이 잘못되면 throw', () => {
    const o = JSON.parse(exportBackup(sample()))
    o.state.cards.a.stage = 'x'
    expect(() => parseBackup(JSON.stringify(o))).toThrow()
  })
  test('saved가 없는 예전 백업도 읽힌다', () => {
    const o = JSON.parse(exportBackup(sample()))
    delete o.state.saved
    expect(parseBackup(JSON.stringify(o)).saved).toEqual([])
  })
  test('기본 설정은 {1,10,50,20:00}', () => {
    expect(defaultState().settings).toEqual({ level: 1, newPerDay: 10, reviewCap: 50, reminderTime: '20:00' })
  })
})
