import { allWords } from '../data/words'
import { buildQueue } from '../lib/queue'
import { addDays } from '../lib/srs'
import type { AppState } from '../lib/store'

const LEVELS = ['', '중학 기초', '고교', '토익', '교양·원서']

type Props = { state: AppState; today: string; onStart: () => void; onSettings: () => void }

export default function Home({ state, today, onStart, onSettings }: Props) {
  const q = buildQueue(state, allWords, today)
  const d = state.doneToday.date === today ? state.doneToday : { newCount: 0, reviewCount: 0 }
  const done = d.newCount + d.reviewCount
  const total = done + q.review.length + q.fresh.length
  // 어제까지 이어진 스트릭만 표시 (오늘·어제가 아니면 이미 끊김)
  const alive = state.streak.last === today || state.streak.last === addDays(today, -1)
  return (
    <main>
      <div className="streak"><b>{alive ? state.streak.count : 0}</b><span>일 연속 학습</span></div>
      <p className="level">{LEVELS[state.settings.level]}</p>
      <section className="today">
        <div className="nums">
          <div><b>{q.review.length}</b><small>복습</small></div>
          <div><b>{q.fresh.length}</b><small>새 단어</small></div>
        </div>
        <progress value={done} max={total || 1} />
        <p className="muted">오늘 {done} / {total} 완료</p>
      </section>
      <div className="foot">
        <button className="primary" onClick={onStart} disabled={q.review.length + q.fresh.length === 0}>
          {total > 0 && q.review.length + q.fresh.length === 0 ? '오늘 학습을 마쳤어요' : '시작하기'}
        </button>
        <button className="ghost" onClick={onSettings}>설정</button>
      </div>
    </main>
  )
}
