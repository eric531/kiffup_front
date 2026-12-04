import type { Router } from 'vue-router'
import { api } from '@/lib/api'
import { APP } from '@/lib/app'

/**
 * In-house audience measurement (back-office statistics): a signal on each page of the app and
 * every minute while it is in front, to know who is online. The phone keeps a random id, sent as
 * is and stored hashed; nothing is shared with anyone. The back-office itself is not measured.
 */
const DEVICE_KEY = 'kiffup-device'
const HEARTBEAT_MS = 60_000

let memoryDevice: string | null = null

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

export function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id) {
      id = randomId()
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch {
    // Private mode or blocked storage: one id for this page only.
    return (memoryDevice ??= randomId())
  }
}

function installed(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function measured(path: string): boolean {
  return !path.startsWith('/admin')
}

function send(page: boolean): void {
  api
    .post('/api/v1/public/visits', { app: APP, device: deviceId(), installed: installed(), page })
    .catch(() => {
      // Statistics only: never bother the visitor.
    })
}

export function trackVisits(router: Router): void {
  router.afterEach((to, from, failure) => {
    if (failure || !measured(to.path)) return
    // Same page with another hash or query (e.g. #reserver): not a new page.
    if (from.matched.length && to.path === from.path) return
    send(true)
  })

  const beat = () => {
    if (document.visibilityState === 'visible' && measured(router.currentRoute.value.path)) {
      send(false)
    }
  }
  window.setInterval(beat, HEARTBEAT_MS)
  document.addEventListener('visibilitychange', beat)
}
