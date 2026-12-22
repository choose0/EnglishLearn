import { useState } from 'react'
import type { Level } from '../data/types'
import { enableReminder } from '../lib/notify'
import { exportBackup, parseBackup, type AppState } from '../lib/store'

type Props = { state: AppState; update: (fn: (s: AppState) => AppState) => void; onBack: () => void; onLevelTest: () => void }

const validCount = (v: string) => /^\d+$/.test(v) && +v >= 1 && +v <= 200

export default function Settings({ state, update, onBack, onLevelTest }: Props) {
  const st = state.settings
  const [newPerDay, setNew] = useState(String(st.newPerDay))
  const [reviewCap, setCap] = useState(String(st.reviewCap))
  const [msg, setMsg] = useState('')

  const setNum = (key: 'newPerDay' | 'reviewCap', v: string) => {
    ;(key === 'newPerDay' ? setNew : setCap)(v)
    if (validCount(v)) update((s) => ({ ...s, settings: { ...s.settings, [key]: +v } }))
  }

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

  return (
    <main>
      <h2 className="prompt">설정</h2>
      <div className="form">
        <label className="row">단계
          <select value={st.level} onChange={(e) => update((s) => ({ ...s, settings: { ...s.settings, level: +e.target.value as Level } }))}>
            <option value={1}>① 중학 기초</option><option value={2}>② 고교</option>
            <option value={3}>③ 토익</option><option value={4}>④ 교양·원서</option>
          </select>
        </label>
        <button className="ghost" onClick={onLevelTest}>레벨 테스트 다시 보기</button>
        <label className="row">하루 새 단어
          <input inputMode="numeric" value={newPerDay} onChange={(e) => setNum('newPerDay', e.target.value)} />
        </label>
        {!validCount(newPerDay) && <p className="err" role="alert">1~200 사이 숫자를 입력하세요</p>}
        <label className="row">하루 복습 상한
          <input inputMode="numeric" value={reviewCap} onChange={(e) => setNum('reviewCap', e.target.value)} />
        </label>
        {!validCount(reviewCap) && <p className="err" role="alert">1~200 사이 숫자를 입력하세요</p>}
        <label className="row">알림 시간
          <input type="time" value={st.reminderTime} onChange={(e) => update((s) => ({ ...s, settings: { ...s.settings, reminderTime: e.target.value } }))} />
        </label>
        <button className="ghost" onClick={async () => setMsg({ granted: '알림이 켜졌어요 (기기에 따라 시각이 다소 늦을 수 있음)', denied: '알림 권한이 거부되었어요', unsupported: '이 기기/브라우저는 백그라운드 알림을 지원하지 않아요' }[await enableReminder(st.reminderTime)])}>알림 켜기</button>
        <p className="sec">백업</p>
        <button className="ghost" onClick={download}>백업 내보내기</button>
        <label className="row">백업 가져오기
          <input type="file" accept="application/json" onChange={(e) => upload(e.target.files?.[0])} />
        </label>
        {msg && <p className="msg" role="status">{msg}</p>}
      </div>
      <div className="foot"><button className="primary" onClick={onBack}>홈으로</button></div>
    </main>
  )
}
