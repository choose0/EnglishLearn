import { addDays } from './srs'

export type Streak = { count: number; last: string }

export function bumpStreak(streak: Streak, today: string): Streak {
  if (streak.last === today) return streak
  const count = streak.last === addDays(today, -1) ? streak.count + 1 : 1
  return { count, last: today }
}
