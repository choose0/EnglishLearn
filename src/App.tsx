import { useState } from 'react'
import Home from './screens/Home'
import Session from './screens/Session'
import { toDateStr } from './lib/srs'
import { useAppState } from './lib/useAppState'

export default function App() {
  const { state, update } = useAppState()
  const [view, setView] = useState<'home' | 'session' | 'settings'>('home')
  if (!state) return <main>불러오는 중…</main>
  const today = toDateStr(new Date())
  if (view === 'session') return <Session state={state} update={update} today={today} onExit={() => setView('home')} />
  return <Home state={state} today={today} onStart={() => setView('session')} onSettings={() => setView('settings')} />
}
