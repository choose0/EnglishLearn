import { useMemo, useState } from 'react'
import Sheet from '../components/Sheet'
import type { Level, Word } from '../data/types'
import { allWords } from '../data/words'
import type { AppState } from '../lib/store'
import { speak } from '../lib/tts'

const LV = ['', '중학', '고교', '토익', '원서']
const FILTERS = ['전체', '학습중', '외움', '안 봄'] as const
type Filter = (typeof FILTERS)[number]

const statusOf = (s: AppState, id: string): Filter => {
  const c = s.cards[id]
  return !c ? '안 봄' : c.stage >= 4 ? '외움' : '학습중'
}

export default function Words({ state }: { state: AppState }) {
  const [level, setLevel] = useState<Level>(state.settings.level)
  const [filter, setFilter] = useState<Filter>('전체')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Word | null>(null)
  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    return allWords.filter(
      (w) => w.level === level && (filter === '전체' || statusOf(state, w.id) === filter) && (!k || w.word.toLowerCase().includes(k) || w.meaning.includes(k)),
    )
  }, [level, filter, q, state])
  return (
    <main>
      <h2 className="title">단어장</h2>
      <div className="seg">
        {([1, 2, 3, 4] as Level[]).map((l) => (
          <button key={l} className={l === level ? 'on' : ''} onClick={() => setLevel(l)}>{LV[l]}</button>
        ))}
      </div>
      <input className="search" type="search" placeholder="단어 또는 뜻 검색" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <p className="muted">{list.length}개</p>
      <div className="group">
        {list.map((w) => (
          <button key={w.id} className="item word-row" onClick={() => setOpen(w)}>
            <span className="wr"><b>{w.word}</b><small>{w.meaning}</small></span>
            <span className={`badge b-${statusOf(state, w.id) === '외움' ? 'ok' : statusOf(state, w.id) === '학습중' ? 'ing' : 'new'}`}>{statusOf(state, w.id)}</span>
          </button>
        ))}
        {list.length === 0 && <p className="empty">조건에 맞는 단어가 없어요</p>}
      </div>
      {open && (
        <Sheet onClose={() => setOpen(null)}>
          <div className="wordline"><h3 className="hw">{open.word}</h3><button className="spk" onClick={() => speak(open.word)} aria-label="발음 듣기" /></div>
          <p className="pos">{open.pos}</p>
          <p className="meaning">{open.meaning}</p>
          <p className="ex">{open.example}</p>
          <p className="exko">{open.exampleKo}</p>
          {state.cards[open.id] && <p className="muted">다음 복습 {state.cards[open.id].due}</p>}
        </Sheet>
      )}
    </main>
  )
}
