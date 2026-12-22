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
  // 폰의 뒤로 가기: 화면 전환을 브라우저 history에 쌓고, 뒤로 가면 이전 화면으로 (맨 처음 화면에서 한 번 더 누르면 앱 종료)
  type View = NonNullable<typeof view>
  const push = (v: View) => { history.pushState({ v }, ''); setView(v) }
  const back = () => history.back()
  useEffect(() => {
    const onPop = (e: PopStateEvent) => setView(e.state?.v ?? null)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => { const t = setTimeout(() => setSplash(false), 1300); return () => clearTimeout(t) }, [])
  if (!state || splash) return <Splash />
  const today = toDateStr(new Date())
  // 첫 실행(기록 없음 + 테스트 이력 없음)이면 환영 화면 → 레벨 테스트
  const firstRun = !localStorage.getItem(TESTED) && Object.keys(state.cards).length === 0
  const v = view ?? (firstRun ? 'welcome' : 'home')
  const finishTest = (level: 1 | 2 | 3 | 4 | null) => {
    localStorage.setItem(TESTED, '1')
    if (level) update((s) => ({ ...s, settings: { ...s.settings, level } }))
    history.replaceState({ v: 'home' }, '') // 테스트 화면은 기록에서 지운다
    setView('home')
  }
  if (v === 'welcome') return <Welcome onStart={() => push('test')} onSkip={() => finishTest(null)} />
  if (v === 'test') return <LevelTest onDone={finishTest} />
  if (v === 'session') return <Session state={state} update={update} today={today} onExit={back} />
  const go = (t: Tab) => t !== v && push(t)
  return (
    <>
      {v === 'settings' ? <Settings state={state} update={update} onLevelTest={() => push('test')} /> : v === 'words' ? <Words state={state} update={update} /> : <Home state={state} today={today} onStart={() => push('session')} />}
      <Tabs active={v === 'settings' ? 'settings' : v === 'words' ? 'words' : 'home'} onGo={go} />
    </>
  )
}
