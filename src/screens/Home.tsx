import Logo from '../components/Logo'
import { allWords } from '../data/words'
import { buildQueue } from '../lib/queue'
import { addDays } from '../lib/srs'
import type { AppState } from '../lib/store'

const LEVELS = ['', '중학 기초', '고교', '토익', '교양·원서']

type Props = { state: AppState; today: string; onStart: () => void }

function Ring({ value, max }: { value: number; max: number }) {
  const r = 46, c = 2 * Math.PI * r
  return (
    <svg className="ring" viewBox="0 0 108 108" aria-hidden="true">
      <circle cx="54" cy="54" r={r} />
      <circle cx="54" cy="54" r={r} className="arc" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value / (max || 1)))} />
    </svg>
  )
}

export default function Home({ state, today, onStart }: Props) {
  const q = buildQueue(state, allWords, today)
  const d = state.doneToday.date === today ? state.doneToday : { newCount: 0, reviewCount: 0 }
  const done = d.newCount + d.reviewCount
  const left = q.review.length + q.fresh.length
  const total = done + left
  // 어제까지 이어진 스트릭만 표시 (오늘·어제가 아니면 이미 끊김)
  const alive = state.streak.last === today || state.streak.last === addDays(today, -1)
  const lv = state.settings.level
  const words = allWords.filter((w) => w.level === lv)
  const seen = words.filter((w) => state.cards[w.id]).length
  const mastered = words.filter((w) => (state.cards[w.id]?.stage ?? 0) >= 4).length
  return (
    <main>
      <header className="bar">
        <span className="brand"><Logo size={30} /> EnglishLearn</span>
        <span className="chip"><b>{alive ? state.streak.count : 0}</b>일 연속</span>
      </header>
      <section className="hero">
        <div className="ringbox">
          <Ring value={done} max={total} />
          <div className="mid"><b>{done}</b><small>/ {total}</small></div>
        </div>
        <div className="heroinfo">
          <h2>{total > 0 && left === 0 ? '오늘 목표 달성!' : '오늘의 학습'}</h2>
          <p>복습 {q.review.length} · 새 단어 {q.fresh.length} 남음</p>
          <button className="cta" onClick={onStart} disabled={left === 0}>{left === 0 ? '내일 또 만나요' : done > 0 ? '이어서 학습' : '학습 시작'}</button>
        </div>
      </section>
      <section className="lvcard">
        <div className="lvhead"><span className="level">{lv}단계 · {LEVELS[lv]}</span><small>{words.length}개 중</small></div>
        <div className="stats">
          <div><b>{seen}</b><small>학습함</small></div>
          <div><b>{mastered}</b><small>외움</small></div>
          <div><b>{words.length - seen}</b><small>남음</small></div>
        </div>
        <progress value={seen} max={words.length || 1} />
      </section>
    </main>
  )
}
