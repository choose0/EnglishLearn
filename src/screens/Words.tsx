import { useState } from 'react'
import Sheet from '../components/Sheet'
import type { Word } from '../data/types'
import { wordById } from '../data/words'
import { toggleSaved, type AppState } from '../lib/store'
import { speak } from '../lib/tts'

type Props = { state: AppState; update: (fn: (s: AppState) => AppState) => void }

export default function Words({ state, update }: Props) {
  const [open, setOpen] = useState<Word | null>(null)
  const list = state.saved.map(wordById).filter((w): w is Word => !!w)
  return (
    <main>
      <h2 className="title">단어장</h2>
      <p className="muted">틀렸거나 헷갈려서 담아 둔 단어 {list.length}개</p>
      <div className="group">
        {list.map((w) => (
          <button key={w.id} className="item word-row" onClick={() => setOpen(w)}>
            <span className="wr"><b>{w.word}</b><small>{w.meaning}</small></span>
          </button>
        ))}
        {list.length === 0 && <p className="empty">학습 중 틀리거나 '헷갈려요'를 누른 단어가 여기에 쌓여요</p>}
      </div>
      {open && (
        <Sheet onClose={() => setOpen(null)}>
          <div className="wordline"><h3 className="hw">{open.word}</h3><button className="spk" onClick={() => speak(open.word)} aria-label="발음 듣기" /></div>
          <p className="pos">{open.pos}</p>
          <p className="meaning">{open.meaning}</p>
          <p className="ex">{open.example}</p>
          <p className="exko">{open.exampleKo}</p>
          <button className="primary" onClick={() => { update((s) => toggleSaved(s, open.id, false)); setOpen(null) }}>단어장에서 빼기</button>
        </Sheet>
      )}
    </main>
  )
}
