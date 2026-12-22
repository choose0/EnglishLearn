import { useEffect, useState } from 'react'
import type { Level } from '../data/types'
import { LEVELS, LEVEL_COUNT } from '../data/levels'
import { enableReminder } from '../lib/notify'
import { exportBackup, parseBackup, type AppState } from '../lib/store'

type Props = { state: AppState; update: (fn: (s: AppState) => AppState) => void; onLevelTest: () => void }


function Stepper({ value, min, max, step, onChange, label }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="stepper">
      <button aria-label={`${label} 줄이기`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button>
      <b>{value}</b>
      <button aria-label={`${label} 늘리기`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button>
    </div>
  )
}

export default function Settings({ state, update, onLevelTest }: Props) {
  const st = state.settings
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(''), 5000)
    return () => clearTimeout(t)
  }, [msg])
  const set = (patch: Partial<typeof st>) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } }))

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([exportBackup(state)], { type: 'application/json' }))
    a.download = `englishlearn-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const upload = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = parseBackup(await file.text()) // 성공해야만 교체 — 실패 시 기존 기록 유지
      update(() => parsed)
      setMsg('가져오기 완료')
    } catch (e) {
      setMsg(`가져오기 실패: ${(e as Error).message} (기존 기록은 그대로입니다)`)
    }
  }

  const remind = async () =>
    setMsg({ granted: '알림이 켜졌어요 (기기에 따라 시각이 다소 늦을 수 있어요)', denied: '알림 권한이 거부되었어요', unsupported: '이 기기는 백그라운드 알림을 지원하지 않아요' }[await enableReminder(st.reminderTime)])

  return (
    <main>
      <h2 className="title">설정</h2>
      <p className="gh">학습</p>
      <div className="group">
        <div className="item col set">
          <span>단계 (총 {LEVEL_COUNT}단계)</span>
          <div className="seg">
            {([1, 2, 3, 4] as Level[]).map((l) => (
              <button key={l} className={l === st.level ? 'on' : ''} onClick={() => set({ level: l })}>{LEVELS[l].name}</button>
            ))}
          </div>
          <p className="muted">{st.level}단계: {LEVELS[st.level].desc}</p>
        </div>
        <div className="item set"><span>하루 새 단어</span><Stepper label="하루 새 단어" value={st.newPerDay} min={1} max={50} step={1} onChange={(v) => set({ newPerDay: v })} /></div>
        <div className="item set"><span>하루 복습 상한</span><Stepper label="하루 복습 상한" value={st.reviewCap} min={10} max={200} step={10} onChange={(v) => set({ reviewCap: v })} /></div>
        <button className="item link" onClick={onLevelTest}>레벨 테스트 다시 보기<i className="ic ic-chev" /></button>
      </div>
      <p className="gh">알림</p>
      <div className="group">
        <label className="item set">알림 시간<input type="time" value={st.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} /></label>
        <button className="item link" onClick={remind}>알림 켜기<i className="ic ic-chev" /></button>
      </div>
      <p className="gh">데이터</p>
      <div className="group">
        <button className="item link" onClick={download}>백업 내보내기<i className="ic ic-chev" /></button>
        <label className="item link">백업 가져오기<i className="ic ic-chev" /><input type="file" accept="application/json" hidden onChange={(e) => upload(e.target.files?.[0])} /></label>
      </div>
      <p className="muted foot-note">학습 기록은 이 기기에만 저장돼요. 기기를 바꾸기 전에 백업하세요.</p>
      {msg && <p className="toast" role="status">{msg}</p>}
    </main>
  )
}
