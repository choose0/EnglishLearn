import Logo from '../components/Logo'
import { LEVELS, LEVEL_COUNT } from '../data/levels'
import { allWords } from '../data/words'
import { buildQueue } from '../lib/queue'
import { addDays } from '../lib/srs'
import type { AppState } from '../lib/store'


type Props = { state: AppState; today: string; onStart: () => void }

export default function Home({ state, today, onStart }: Props) {
  const q = buildQueue(state, allWords, today)
  const d = state.doneToday.date === today ? state.doneToday : { newCount: 0, reviewCount: 0 }
  const done = d.newCount + d.reviewCount
  const left = q.review.length + q.fresh.length
  const total = done + left
  const { count, last } = state.streak
  // 어제까지 이어진 스트릭만 표시 (오늘·어제가 아니면 이미 끊김)
  const days = last === today || last === addDays(today, -1) ? count : 0
  const lv = state.settings.level
  const words = allWords.filter((w) => w.level === lv)
  const seen = words.filter((w) => state.cards[w.id]).length
  const mastered = words.filter((w) => (state.cards[w.id]?.stage ?? 0) >= 4).length
  const todo = [q.review.length && `복습 ${q.review.length}개`, q.fresh.length && `새 단어 ${q.fresh.length}개`].filter(Boolean).join(', ')
  return (
    <main>
      <header className="bar">
        <span className="brand"><Logo size={24} />EnglishLearn</span>
        {days > 0 && <span className="muted">{days}일째 학습 중</span>}
      </header>
      <h2 className="lead">{left > 0 ? `오늘 ${todo}` : total > 0 ? '오늘 학습을 마쳤어요' : '오늘은 학습할 단어가 없어요'}</h2>
      <div>
        <progress value={done} max={total || 1} />
        <p className="muted sub">{done} / {total} 완료</p>
      </div>
      <button className="primary" onClick={onStart} disabled={left === 0}>{done > 0 ? '이어서 학습' : '학습 시작'}</button>
      <div className="group">
        <div className="item kv"><span>현재 단계 (총 {LEVEL_COUNT}단계)</span><b>{lv}단계 {LEVELS[lv].name}</b></div>
        <p className="item muted">{LEVELS[lv].desc}</p>
        <div className="item kv"><span>학습한 단어</span><b>{seen} / {words.length}</b></div>
        <div className="item kv"><span>외운 단어</span><b>{mastered}</b></div>
      </div>
    </main>
  )
}
