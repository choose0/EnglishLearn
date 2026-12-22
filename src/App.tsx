import { useEffect, useState } from 'react'
import Tabs, { type Tab } from './components/Tabs'
import Home from './screens/Home'
import LevelTest from './screens/LevelTest'
import Session from './screens/Session'
import Settings from './screens/Settings'
import Words from './screens/Words'
import Splash from './screens/Splash'
import Welcome from './screens/Welcome'
import { toDateStr } from './lib/srs'
import { useAppState } from './lib/useAppState'

const TESTED = 'englishlearn-level-tested'

export default function App() {
  const { state, update } = useAppState()
  const [view, setView] = useState<'home' | 'session' | 'settings' | 'words' | 'test' | 'welcome' | null>(null)
  const [splash, setSplash] = useState(true)
  useEffect(() => { const t = setTimeout(() => setSplash(false), 1300); return () => clearTimeout(t) }, [])
  if (!state || splash) return <Splash />
  const today = toDateStr(new Date())
  // 첫 실행(기록 없음 + 테스트 이력 없음)이면 환영 화면 → 레벨 테스트
  const firstRun = !localStorage.getItem(TESTED) && Object.keys(state.cards).length === 0
  const v = view ?? (firstRun ? 'welcome' : 'home')
  const finishTest = (level: 1 | 2 | 3 | 4 | null) => {
    localStorage.setItem(TESTED, '1')
    if (level) update((s) => ({ ...s, settings: { ...s.settings, level } }))
    setView('home')
  }
  if (v === 'welcome') return <Welcome onStart={() => setView('test')} onSkip={() => finishTest(null)} />
  if (v === 'test') return <LevelTest onDone={finishTest} />
  if (v === 'session') return <Session state={state} update={update} today={today} onExit={() => setView('home')} />
  const go = (t: Tab) => setView(t)
  return (
    <>
      {v === 'settings' ? <Settings state={state} update={update} onLevelTest={() => setView('test')} /> : v === 'words' ? <Words state={state} update={update} /> : <Home state={state} today={today} onStart={() => setView('session')} />}
      <Tabs active={v === 'settings' ? 'settings' : v === 'words' ? 'words' : 'home'} onGo={go} />
    </>
  )
}
