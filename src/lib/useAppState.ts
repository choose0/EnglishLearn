import { useCallback, useEffect, useState } from 'react'
import { loadState, saveState, type AppState } from './store'

export function useAppState() {
  const [state, setState] = useState<AppState | null>(null)
  useEffect(() => {
    loadState().then(setState)
  }, [])
  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState((prev) => {
      if (!prev) return prev
      const next = fn(prev)
      saveState(next).catch((e) => console.error('저장 실패', e))
      return next
    })
  }, [])
  return { state, update }
}
