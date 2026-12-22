// 이번 달 학습 달력: 완료한 날 / 놓친 날(첫 완료일 이후) / 오늘
export default function Calendar({ done, today }: { done: string[]; today: string }) {
  const [y, m] = today.split('-').map(Number)
  const first = new Date(y, m - 1, 1).getDay()
  const days = new Date(y, m, 0).getDate()
  const start = [...done].sort()[0]
  const key = (d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const cls = (d: number) => {
    const k = key(d)
    if (done.includes(k)) return 'done'
    if (k === today) return 'today'
    return start && k > start && k < today ? 'miss' : ''
  }
  const n = Array.from({ length: days }, (_, i) => i + 1).filter((d) => done.includes(key(d))).length
  return (
    <section className="cal">
      <div className="calhead"><b>{y}년 {m}월</b><span className="muted">{n}일 완료</span></div>
      <div className="calgrid">
        {['일', '월', '화', '수', '목', '금', '토'].map((w) => <span key={w} className="wd">{w}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => <span key={i} className={`d ${cls(i + 1)}`}>{i + 1}</span>)}
      </div>
      <p className="muted legend"><i className="lg done" />완료<i className="lg miss" />못 함</p>
    </section>
  )
}
