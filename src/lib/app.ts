/**
 * Two apps from one site: KiffUp Vidéo (Découvrir, Vitrine, messages) and KiffUp Réservation
 * (events, offers, bookings, tickets). Same account, same API; the address tells which app this is.
 *
 * - VITE_VIDEO_URL / VITE_BOOKING_URL (build): the address of each app, e.g. https://kiffup.com and
 *   https://reservation.kiffup.com. Empty: a single site with everything ("all"), as before the split.
 * - ?app=video | booking | all: preview of an app on any address (kept for the browser tab), for
 *   tests and before the addresses exist.
 *
 * A page of the other app is opened there (router guard in router/index.ts): links need no change.
 */
export type AppKind = 'video' | 'booking' | 'all'
export type AppName = Exclude<AppKind, 'all'>

const KINDS: AppKind[] = ['video', 'booking', 'all']
const STORAGE_KEY = 'kiffup-app'

function originOf(url: string | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

const URLS: Record<AppName, string | null> = {
  video: originOf(import.meta.env.VITE_VIDEO_URL),
  booking: originOf(import.meta.env.VITE_BOOKING_URL),
}

function preview(): AppKind | null {
  try {
    const asked = new URLSearchParams(window.location.search).get('app') as AppKind | null
    if (asked && KINDS.includes(asked)) {
      sessionStorage.setItem(STORAGE_KEY, asked)
      return asked
    }
    const kept = sessionStorage.getItem(STORAGE_KEY) as AppKind | null
    return kept && KINDS.includes(kept) ? kept : null
  } catch {
    return null
  }
}

export function detectApp(origin: string = window.location.origin): AppKind {
  const asked = preview()
  if (asked) return asked
  if (URLS.video && origin === URLS.video) return 'video'
  if (URLS.booking && origin === URLS.booking) return 'booking'
  return 'all'
}

export const APP: AppKind = typeof window === 'undefined' ? 'all' : detectApp()

/** This site shows the pages of that app. */
export function hasApp(app: AppName, current: AppKind = APP): boolean {
  return current === 'all' || current === app
}

export const APP_LABELS: Record<AppName, string> = {
  video: 'KiffUp Vidéo',
  booking: 'KiffUp Réservation',
}

/** The name of this site's app, as installed on the phone ("KiffUp" for one site with both). */
export const APP_NAME: string = APP === 'all' ? 'KiffUp' : APP_LABELS[APP]

/**
 * Address of a page of the other app: on its own address when known, otherwise on this one in
 * preview mode (?app=…), which reloads the site as that app.
 */
export function otherAppHref(app: AppName, fullPath: string): string {
  const base = URLS[app]
  if (base) return `${base}${fullPath}`
  const url = new URL(fullPath, window.location.origin)
  url.searchParams.set('app', app)
  return `${url.pathname}${url.search}${url.hash}`
}

/** Pages of one app only (by route name); the others (account, messages, legal, admin…) are in both. */
const ROUTE_APPS: Record<string, AppName> = {
  discover: 'video',
  'discover-vitrine': 'video',
  'discover-video': 'video',
  'partner.videos': 'video',
  'partner.spotlight': 'video',
  home: 'booking',
  stays: 'booking',
  stay: 'booking',
  event: 'booking',
  listing: 'booking',
  booking: 'booking',
  'partner.dashboard': 'booking',
  'partner.bookings': 'booking',
  'partner.check-in': 'booking',
  'partner.listings': 'booking',
  'partner.listings.create': 'booking',
  'partner.listings.edit': 'booking',
  'partner.balance': 'booking',
  'partner.hours': 'booking',
}

export function routeApp(name: unknown): AppName | null {
  return typeof name === 'string' ? (ROUTE_APPS[name] ?? null) : null
}
