import { useEffect, useState } from 'react'
import Tabs, { type Tab } from './components/Tabs'
import Home from './screens/Home'
import Session from './screens/Session'
import Settings from './screens/Settings'
import Words from './screens/Words'
import Splash from './screens/Splash'
import { toDateStr } from './lib/srs'
import { useAppState } from './lib/useAppState'

export default function App() {
  const { state, update } = useAppState()
  const [view, setView] = useState<'home' | 'session' | 'settings' | 'words' | null>(null)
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
  const v = view ?? 'home'
  if (v === 'session') return <Session state={state} update={update} today={today} onExit={back} />
  const go = (t: Tab) => t !== v && push(t)
  return (
    <>
      {v === 'settings' ? <Settings state={state} update={update} /> : v === 'words' ? <Words state={state} update={update} /> : <Home state={state} today={today} onStart={() => push('session')} />}
      <Tabs active={v === 'settings' ? 'settings' : v === 'words' ? 'words' : 'home'} onGo={go} />
    </>
  )
}
