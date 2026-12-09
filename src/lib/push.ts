import type { Router } from 'vue-router'
import { api, request } from '@/lib/api'
import { APP } from '@/lib/app'

/**
 * Phone notifications (web push): the new Vitrine video of the day, what is new after a few days
 * away, the team's campaigns (holidays, concerts). Android: in Chrome, installed or not. iPhone:
 * only once the app is on the home screen (iOS 16.4+), Safari has no notifications for a tab.
 */
export type PushState = 'unsupported' | 'denied' | 'default' | 'granted'

export function pushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

let keyRequest: Promise<string | null> | null = null

/** The server's public key, null when the notifications are not set up there. */
export function pushKey(): Promise<string | null> {
  keyRequest ??= api
    .get<{ data: { key: string | null } }>('/api/v1/public/push/key')
    .then((r) => r.data.key)
    .catch(() => {
      keyRequest = null
      return null
    })
  return keyRequest
}

export function pushPermission(): PushState {
  if (!pushSupported()) return 'unsupported'
  return Notification.permission as PushState
}

async function worker(): Promise<ServiceWorkerRegistration> {
  // In production main.ts registers it at load; registered here otherwise (first subscription).
  if (!(await navigator.serviceWorker.getRegistration())) {
    await navigator.serviceWorker.register('/sw.js')
  }
  return navigator.serviceWorker.ready
}

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  const raw = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}

async function save(subscription: PushSubscription): Promise<void> {
  const json = subscription.toJSON()
  await api.post('/api/v1/public/push/subscriptions', {
    endpoint: json.endpoint,
    keys: json.keys,
    app: APP,
  })
}

/** Asks the phone (its own dialog), then keeps the subscription on the server. */
export async function enablePush(): Promise<boolean> {
  const key = await pushKey()
  if (!pushSupported() || !key) return false
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return false
  try {
    const registration = await worker()
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(key),
      }))
    await save(subscription)
    return true
  } catch {
    return false
  }
}

export async function disablePush(): Promise<void> {
  if (!pushSupported()) return
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return
  await request('DELETE', '/api/v1/public/push/subscriptions', {
    body: { endpoint: subscription.endpoint },
  }).catch(() => undefined)
  await subscription.unsubscribe().catch(() => undefined)
}

/** Whether this browser currently receives the notifications. */
export async function pushEnabled(): Promise<boolean> {
  if (pushPermission() !== 'granted') return false
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) != null
}

/**
 * Sends the subscription again (app opened, logged in or out): the server links it to the account
 * now logged in on this browser, or to none.
 */
export async function syncPush(): Promise<void> {
  if (pushPermission() !== 'granted') return
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    const subscription = await registration?.pushManager.getSubscription()
    if (subscription) await save(subscription)
  } catch {
    // Notifications only: never bother the visitor.
  }
}

/**
 * A link of a notification or of a KiffUp WhatsApp message (?n=…): counted as opened for the
 * back-office statistics, then removed from the address.
 */
export function trackOpenedNotifications(router: Router): void {
  router.afterEach((to) => {
    const token = to.query.n
    if (typeof token !== 'string' || token === '') return
    api.post('/api/v1/public/notifications/opened', { n: token }).catch(() => undefined)
    const query = { ...to.query }
    delete query.n
    router.replace({ path: to.path, query, hash: to.hash })
  })
}
