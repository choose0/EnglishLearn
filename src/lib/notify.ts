export async function enableReminder(_time: string): Promise<'granted' | 'denied' | 'unsupported'> {
  // 알림 시각은 SW가 저장된 설정(reminderTime)을 읽어 판단하므로 인자는 호환용
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported'
  const reg: any = await navigator.serviceWorker.ready
  if (!reg.periodicSync) return 'unsupported'
  if ((await Notification.requestPermission()) !== 'granted') return 'denied'
  await reg.periodicSync.register('daily-review', { minInterval: 24 * 60 * 60 * 1000 })
  return 'granted'
}
