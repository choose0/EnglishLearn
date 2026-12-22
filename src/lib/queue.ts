import type { Word } from '../data/types'
import type { AppState } from './store'

export function buildQueue(state: AppState, words: Word[], today: string): { review: string[]; fresh: string[] } {
  const { settings, cards, doneToday } = state
  const done = doneToday.date === today ? doneToday : { newCount: 0, reviewCount: 0 }
  const review = Object.values(cards)
    .filter((c) => c.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, Math.max(0, settings.reviewCap - done.reviewCount))
    .map((c) => c.id)
  const fresh = words
    .filter((w) => w.level === settings.level && !cards[w.id])
    .slice(0, Math.max(0, settings.newPerDay - done.newCount))
    .map((w) => w.id)
  return { review, fresh }
}
