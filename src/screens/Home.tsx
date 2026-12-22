import Logo from '../components/Logo'
import { allWords } from '../data/words'
import { buildQueue } from '../lib/queue'
import { addDays } from '../lib/srs'
import type { AppState } from '../lib/store'
import { speak } from '../lib/tts'

const LEVELS = ['', '중학 기초', '고교', '토익', '교양·원서']
const DAYS = ['월', '화', '수', '목', '금', '토', '일']

type Props = { state: AppState; today: string; onStart: () => void }

function Ring({ value, max }: { value: number; max: number }) {
  const r = 42, c = 2 * Math.PI * r
  return (
    <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r={r} />
      <circle cx="50" cy="50" r={r} className="arc" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value / (max || 1)))} />
    </svg>
  )
}

export default function Home({ state, today, onStart }: Props) {
  const q = buildQueue(state, allWords, today)
  const d = state.doneToday.date === today ? state.doneToday : { newCount: 0, reviewCount: 0 }
  const done = d.newCount + d.reviewCount
  const left = q.review.length + q.fresh.length
  const total = done + left
  const { count, last } = state.streak
  // 어제까지 이어진 스트릭만 표시 (오늘·어제가 아니면 이미 끊김)
  const alive = last === today || last === addDays(today, -1)
  const lv = state.settings.level
  const words = allWords.filter((w) => w.level === lv)
  const seen = words.filter((w) => state.cards[w.id]).length
  const mastered = words.filter((w) => (state.cards[w.id]?.stage ?? 0) >= 4).length
  // 이번 주(월~일) 중 연속 학습한 날 표시
  const dow = (new Date(today + 'T00:00:00').getDay() + 6) % 7
  const week = DAYS.map((label, i) => {
    const date = addDays(today, i - dow)
    return { label, date, on: !!last && date <= last && date > addDays(last, -count), today: date === today }
  })
  // 오늘의 단어: 날짜로 고정 선택
  const wod = words[[...today].reduce((a, c) => a + c.charCodeAt(0), 0) % words.length]
  const [m, dd] = today.split('-').slice(1).map(Number)
  return (
    <main>
      <header className="bar">
        <span className="brand"><Logo size={28} /> EnglishLearn</span>
        <span className="chip"><i className="ic ic-flame" /><b>{alive ? count : 0}</b>일째</span>
      </header>
      <div>
        <p className="muted">{m}월 {dd}일</p>
        <h2 className="title">{total > 0 && left === 0 ? '오늘 목표 달성!' : '오늘의 학습'}</h2>
      </div>
      <div className="week">
        {week.map((w) => (
          <div key={w.date} className={`${w.on ? 'on' : ''} ${w.today ? 'today' : ''}`}>
            <small>{w.label}</small><i />
          </div>
        ))}
      </div>
      <section className="hero">
        <div className="ringbox">
          <Ring value={done} max={total} />
          <div className="mid"><b>{done}</b><small>/ {total}</small></div>
        </div>
        <div className="heroinfo">
          <p>복습 <b>{q.review.length}</b> · 새 단어 <b>{q.fresh.length}</b></p>
          <button className="cta" onClick={onStart} disabled={left === 0}>{left === 0 ? '내일 또 만나요' : done > 0 ? '이어서 학습' : '학습 시작'}</button>
        </div>
      </section>
      {wod && (
        <section className="wod">
          <div>
            <span className="tag">오늘의 단어</span>
            <h3 className="hw">{wod.word}</h3>
            <p className="muted">{wod.pos} · {wod.meaning}</p>
          </div>
          <button className="spk" onClick={() => speak(wod.word)} aria-label="발음 듣기" />
        </section>
      )}
      <section className="lvcard">
        <div className="lvhead"><span className="level">{lv}단계 · {LEVELS[lv]}</span><small>{words.length}개</small></div>
        <progress value={seen} max={words.length || 1} />
        <div className="stats">
          <div><b>{seen}</b><small>학습함</small></div>
          <div><b>{mastered}</b><small>외움</small></div>
          <div><b>{words.length - seen}</b><small>남음</small></div>
        </div>
      </section>
    </main>
  )
}
