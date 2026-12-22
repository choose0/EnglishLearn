export type Level = 1 | 2 | 3 | 4

export type Word = {
  id: string
  word: string
  pos: string
  meaning: string
  example: string
  exampleKo: string
  level: Level
}
