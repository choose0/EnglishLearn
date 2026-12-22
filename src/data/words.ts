import type { Level, Word } from './types'
import l1 from './words/level1.json'
import l2 from './words/level2.json'
import l3 from './words/level3.json'
import l4 from './words/level4.json'

export const allWords = [...l1, ...l2, ...l3, ...l4] as Word[]

export const wordsByLevel = (level: Level): Word[] => allWords.filter((w) => w.level === level)

export const wordById = (id: string): Word | undefined => allWords.find((w) => w.id === id)
