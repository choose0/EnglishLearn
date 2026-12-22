import { get, set } from 'idb-keyval'
import type { Level } from '../data/types'
import type { Card } from './srs'
import type { Streak } from './streak'

export type Settings = { level: Level; newPerDay: number; reviewCap: number; reminderTime: string }
export type AppState = {
  cards: Record<string, Card>
  settings: Settings
  streak: Streak
  doneToday: { date: string; newCount: number; reviewCount: number }
}

const KEY = 'englishlearn-state'

export const defaultState = (): AppState => ({
  cards: {},
  settings: { level: 1, newPerDay: 10, reviewCap: 50, reminderTime: '20:00' },
  streak: { count: 0, last: '' },
  doneToday: { date: '', newCount: 0, reviewCount: 0 },
})

export async function loadState(): Promise<AppState> {
  return (await get<AppState>(KEY)) ?? defaultState()
}

export async function saveState(s: AppState): Promise<void> {
  await set(KEY, s)
}

export const exportBackup = (s: AppState): string => JSON.stringify({ app: 'englishlearn', version: 1, state: s }, null, 2)

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isStr = (v: unknown): v is string => typeof v === 'string'
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

// 형식이 틀리면 throw. 호출 측은 성공한 뒤에만 saveState 한다 (기존 기록 보호).
export function parseBackup(json: string): AppState {
  const root = JSON.parse(json)
  const s = isObj(root) ? root.state : undefined
  if (!isObj(s) || !isObj(s.cards) || !isObj(s.settings) || !isObj(s.streak) || !isObj(s.doneToday)) {
    throw new Error('백업 형식이 올바르지 않습니다')
  }
  for (const [id, c] of Object.entries(s.cards)) {
    if (!isObj(c) || c.id !== id || !isNum(c.stage) || !isStr(c.due)) throw new Error('카드 데이터가 올바르지 않습니다')
  }
  const st = s.settings, sk = s.streak, d = s.doneToday
  if (![1, 2, 3, 4].includes(st.level as number) || !isNum(st.newPerDay) || !isNum(st.reviewCap) || !isStr(st.reminderTime)) {
    throw new Error('설정 데이터가 올바르지 않습니다')
  }
  if (!isNum(sk.count) || !isStr(sk.last) || !isStr(d.date) || !isNum(d.newCount) || !isNum(d.reviewCount)) {
    throw new Error('기록 데이터가 올바르지 않습니다')
  }
  return s as unknown as AppState
}
