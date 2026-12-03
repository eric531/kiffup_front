import type { RouteLocationRaw } from 'vue-router'
import { api } from '@/lib/api'
import { formatEventDate, formatXof } from '@/lib/format'
import { cheapestTariff, perUnitSuffix, type EventItem, type Listing } from '@/types/catalog'

/**
 * "Bande-annonce" of KiffUp Réservation in the video feed: a full-screen card every few videos
 * (setting discovery.teaser_every), for an upcoming event or a listing on sale. In KiffUp Vidéo the
 * link opens KiffUp Réservation (router guard).
 */
export interface FeedTeaser {
  key: string
  kind: 'event' | 'listing'
  title: string
  subtitle: string
  image: string | null
  price: string | null
  to: RouteLocationRaw
}

/** Events first (soonest), then listings, alternated so the feed does not repeat the same kind. */
export async function loadTeasers(): Promise<FeedTeaser[]> {
  const [events, listings] = await Promise.all([
    api
      .get<{ data: EventItem[] }>('/api/v1/public/events')
      .then((r) => r.data)
      .catch(() => [] as EventItem[]),
    api
      .get<{ data: Listing[] }>('/api/v1/public/listings', { per_page: 8 })
      .then((r) => r.data)
      .catch(() => [] as Listing[]),
  ])

  const now = Date.now()
  const fromEvents: FeedTeaser[] = events
    .filter((e) => e.is_bookable && new Date(e.starts_at).getTime() > now)
    .slice(0, 6)
    .map((e) => ({
      key: `event-${e.id}`,
      kind: 'event',
      title: e.name,
      subtitle: `${formatEventDate(e.starts_at)} · ${e.venue}, ${e.city}`,
      image: e.cover_url,
      price: null,
      to: { name: 'event', params: { slug: e.slug } },
    }))
  const fromListings: FeedTeaser[] = listings
    .filter((l) => l.is_bookable)
    .slice(0, 6)
    .map((l) => {
      const tariff = cheapestTariff(l)
      return {
        key: `listing-${l.id}`,
        kind: 'listing',
        title: l.title,
        subtitle: l.city ?? '',
        image: l.photos[0]?.url ?? null,
        price: tariff
          ? `dès ${formatXof(tariff.price.customer_price)}${tariff.unit ? ` ${perUnitSuffix(tariff.unit)}` : ''}`
          : null,
        to: { name: 'stay', params: { listingId: l.id } },
      }
    })

  const mixed: FeedTeaser[] = []
  for (let i = 0; i < Math.max(fromEvents.length, fromListings.length); i++) {
    const event = fromEvents[i]
    const listing = fromListings[i]
    if (event) mixed.push(event)
    if (listing) mixed.push(listing)
  }
  return mixed
}

/**
 * The feed with a teaser after every `every` videos. Positions depend on the video index only, so
 * slides already seen never move when more videos load.
 */
export type FeedSlide<V> =
  | { kind: 'video'; key: string; video: V }
  | { kind: 'teaser'; key: string; teaser: FeedTeaser }

export function withTeasers<V extends { id: number }>(
  videos: V[],
  teasers: FeedTeaser[],
  every: number,
): FeedSlide<V>[] {
  const slides: FeedSlide<V>[] = []
  videos.forEach((video, index) => {
    slides.push({ kind: 'video', key: `${index}-${video.id}`, video })
    const done = index + 1
    if (every > 0 && teasers.length > 0 && done % every === 0) {
      const teaser = teasers[(done / every - 1) % teasers.length]!
      slides.push({ kind: 'teaser', key: `t${done}-${teaser.key}`, teaser })
    }
  })
  return slides
}
