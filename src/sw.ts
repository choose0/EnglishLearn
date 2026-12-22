import { precacheAndRoute } from 'workbox-precaching'
import { get } from 'idb-keyval'

// ponytail: sw.ts는 tsc 대상에서 제외(웹워커 타입 충돌 회피). vite가 번들하며 타입 검사는 안 함.
const sw = self as any

sw.skipWaiting()
sw.addEventListener('activate', () => sw.clients.claim())
precacheAndRoute((self as any).__WB_MANIFEST) // workbox가 "self.__WB_MANIFEST" 문자열을 찾아 치환함

async function remind() {
  const s: any = await get('englishlearn-state')
  if (!s) return
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const due = Object.values<any>(s.cards).filter((c) => c.due <= today).length
  // ponytail: periodicsync는 정확한 시각을 보장 못 함 → 설정 시간 이후에 깨어난 경우만 알림
  if (due > 0 && hhmm >= s.settings.reminderTime) {
    await sw.registration.showNotification('오늘의 영어 복습', { body: `복습할 단어 ${due}개가 기다려요`, icon: 'pwa-192x192.png' })
  }
}

sw.addEventListener('periodicsync', (e: any) => {
  if (e.tag === 'daily-review') e.waitUntil(remind())
})
