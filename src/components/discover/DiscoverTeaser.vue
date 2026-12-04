<script setup lang="ts">
import { CalendarDays, ChevronsDown, ShoppingBag } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { hasApp, otherAppHref } from '@/lib/app'
import type { FeedTeaser } from '@/lib/teasers'

/**
 * A KiffUp Réservation card between the videos of the feed (lib/teasers.ts), labelled as such so it
 * is never mistaken for a partner's video. Swiped away like a video.
 */
defineProps<{ teaser: FeedTeaser }>()
const router = useRouter()
const bookingHere = hasApp('booking')
</script>

<template>
  <section
    class="relative flex h-[calc(100dvh-var(--tabbar))] w-full snap-start snap-always items-center justify-center"
  >
    <div
      class="relative h-full w-full overflow-hidden bg-night-900 sm:aspect-[9/16] sm:w-auto sm:max-w-full"
    >
      <img
        v-if="teaser.image"
        :src="teaser.image"
        alt=""
        class="absolute inset-0 size-full object-cover"
        loading="lazy"
      />
      <div
        v-else
        class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--color-brand-600),transparent_60%),radial-gradient(circle_at_80%_80%,#7c3aed,transparent_55%)] opacity-70"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />

      <div
        class="absolute inset-x-0 bottom-0 space-y-4 px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-white"
      >
        <span class="chip bg-white/15 text-xs font-semibold backdrop-blur">
          <CalendarDays v-if="teaser.kind === 'event'" class="size-3.5" />
          <ShoppingBag v-else class="size-3.5" />
          KiffUp Réservation
        </span>
        <div class="space-y-1">
          <p class="font-display text-3xl leading-tight font-bold text-balance">
            {{ teaser.title }}
          </p>
          <p v-if="teaser.subtitle" class="text-sm text-white/80">{{ teaser.subtitle }}</p>
          <p v-if="teaser.price" class="text-sm font-semibold">{{ teaser.price }}</p>
        </div>
        <RouterLink
          v-if="bookingHere"
          :to="teaser.to"
          class="btn-primary w-full justify-center py-3 text-base"
        >
          {{ teaser.kind === 'event' ? 'Réserver ma place' : 'Réserver' }}
        </RouterLink>
        <!-- KiffUp Réservation in a new tab: the feed stays where it was -->
        <a
          v-else
          :href="otherAppHref('booking', router.resolve(teaser.to).fullPath)"
          target="_blank"
          rel="noopener"
          class="btn-primary w-full justify-center py-3 text-base"
        >
          {{ teaser.kind === 'event' ? 'Réserver ma place' : 'Réserver' }}
        </a>
        <p class="flex items-center justify-center gap-1 text-xs text-white/60">
          <ChevronsDown class="size-4" /> Glisse pour continuer les vidéos
        </p>
      </div>
    </div>
  </section>
</template>
