import { useState } from 'react'
import Home from './screens/Home'
import LevelTest from './screens/LevelTest'
import Session from './screens/Session'
import Settings from './screens/Settings'
import { toDateStr } from './lib/srs'
import { useAppState } from './lib/useAppState'

const TESTED = 'englishlearn-level-tested'

export default function App() {
  const { state, update } = useAppState()
  const [view, setView] = useState<'home' | 'session' | 'settings' | 'test' | null>(null)
  if (!state) return <main>불러오는 중…</main>
  const today = toDateStr(new Date())
  // 첫 실행(기록 없음 + 테스트 이력 없음)이면 레벨 테스트부터
  const firstRun = !localStorage.getItem(TESTED) && Object.keys(state.cards).length === 0
  const v = view ?? (firstRun ? 'test' : 'home')
  if (v === 'test')
    return (
      <LevelTest
        onDone={(level) => {
          localStorage.setItem(TESTED, '1')
          if (level) update((s) => ({ ...s, settings: { ...s.settings, level } }))
          setView('home')
        }}
      />
    )
  if (v === 'session') return <Session state={state} update={update} today={today} onExit={() => setView('home')} />
  if (v === 'settings') return <Settings state={state} update={update} onBack={() => setView('home')} onLevelTest={() => setView('test')} />
  return <Home state={state} today={today} onStart={() => setView('session')} onSettings={() => setView('settings')} />
}
