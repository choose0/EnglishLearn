export type Card = { id: string; stage: number; due: string }

export const INTERVALS = [1, 3, 7, 14, 30]

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return toDateStr(new Date(y, m - 1, d + n))
}

export function answer(card: Card, correct: boolean, today: string): Card {
  if (!correct) return { id: card.id, stage: 0, due: addDays(today, INTERVALS[0]) }
  return {
    id: card.id,
    stage: Math.min(card.stage + 1, INTERVALS.length - 1),
    due: addDays(today, INTERVALS[card.stage]),
  }
}
