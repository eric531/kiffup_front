import { describe, expect, it } from 'vitest'
import { hasApp, otherAppHref, routeApp } from '@/lib/app'
import { withTeasers, type FeedTeaser } from '@/lib/teasers'

describe('two apps from one site', () => {
  it('knows which app shows a page', () => {
    expect(routeApp('discover')).toBe('video')
    expect(routeApp('partner.videos')).toBe('video')
    expect(routeApp('stays')).toBe('booking')
    expect(routeApp('partner.balance')).toBe('booking')
    // Account, messages, legal pages, admin: in both.
    expect(routeApp('account')).toBeNull()
    expect(routeApp('customer.messages')).toBeNull()
    expect(routeApp('admin.dashboard')).toBeNull()
  })

  it('shows everything on one site, one app otherwise', () => {
    expect(hasApp('video', 'all')).toBe(true)
    expect(hasApp('booking', 'all')).toBe(true)
    expect(hasApp('booking', 'video')).toBe(false)
    expect(hasApp('video', 'booking')).toBe(false)
  })

  it('opens the other app in preview mode when its address is not set', () => {
    expect(otherAppHref('booking', '/reserver/12?arrivee=2026-12-24#photos')).toBe(
      '/reserver/12?arrivee=2026-12-24&app=booking#photos',
    )
  })
})

describe('KiffUp Réservation teasers in the video feed', () => {
  const videos = Array.from({ length: 7 }, (_, i) => ({ id: i + 1 }))
  const teaser = (key: string): FeedTeaser => ({
    key,
    kind: 'event',
    title: key,
    subtitle: '',
    image: null,
    price: null,
    to: '/',
  })

  it('puts one after every N videos, in turn', () => {
    const slides = withTeasers(videos, [teaser('a'), teaser('b')], 3)
    expect(slides.map((s) => (s.kind === 'video' ? s.video.id : s.teaser.key))).toEqual([
      1, 2, 3, 'a', 4, 5, 6, 'b', 7,
    ])
  })

  it('keeps the slides already seen in place when more videos load', () => {
    const before = withTeasers(videos.slice(0, 4), [teaser('a')], 3).map((s) => s.key)
    const after = withTeasers(videos, [teaser('a')], 3).map((s) => s.key)
    expect(after.slice(0, before.length)).toEqual(before)
  })

  it('shows none when switched off or with nothing to promote', () => {
    expect(withTeasers(videos, [teaser('a')], 0)).toHaveLength(7)
    expect(withTeasers(videos, [], 3)).toHaveLength(7)
  })
})
