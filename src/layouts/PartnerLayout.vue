<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Clapperboard,
  Clock3,
  Crown,
  LayoutDashboard,
  MessagesSquare,
  Package,
  ReceiptText,
  ScanLine,
  Store,
  Wallet,
} from 'lucide-vue-next'
import AppShell from '@/components/AppShell.vue'
import { APP, APP_LABELS, hasApp, otherAppHref, type AppName } from '@/lib/app'
import { usePartnerProfile } from '@/composables/usePartnerProfile'
import { useAuthStore } from '@/stores/auth'
import { useMessagingStore } from '@/stores/messaging'
import type { NavItem } from '@/types/navigation'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { partner, load, forget } = usePartnerProfile()
const messaging = useMessagingStore()
// Messaging (lot F9): unread badge and real time for every account of the partner.
watch(
  () => partner.value?.id,
  (id) => {
    if (id) messaging.start('partner', id)
  },
  { immediate: true },
)
const messagesItem = computed<NavItem>(() => ({
  label: 'Messages',
  to: { name: 'partner.messages' },
  icon: MessagesSquare,
  badge: messaging.unread,
  prefix: true,
  tab: true,
}))

// What this partner sees here: the apps its account is open on (KiffUp Vidéo only = the former
// "Vitrine", nothing to book, no balance; KiffUp Réservation only = no videos), within this site's
// app (lib/app.ts): KiffUp Vidéo shows only the video pages, KiffUp Réservation only the bookings.
const videoOn = computed(() => hasApp('video') && (partner.value?.video_enabled ?? true))
const bookingOn = computed(() => hasApp('booking') && (partner.value?.booking_enabled ?? true))
const showcase = computed(() => !bookingOn.value)
// Not open on this app at all: "Ma fiche" and messages only, with a link to its app.
const closed = computed(() => !!partner.value && !videoOn.value && !bookingOn.value)
const appLabel = APP === 'all' ? '' : APP_LABELS[APP]
const otherApp = computed<AppName | null>(() => {
  if (APP === 'all' || !partner.value) return null
  const other: AppName = APP === 'video' ? 'booking' : 'video'
  return partner.value[other === 'video' ? 'video_enabled' : 'booking_enabled'] ? other : null
})
const otherAppLink = computed(() =>
  otherApp.value
    ? otherAppHref(otherApp.value, otherApp.value === 'video' ? '/partenaire/videos' : '/partenaire')
    : null,
)
const VIDEO_PAGES = ['partner.videos', 'partner.spotlight']
const BOOKING_PAGES = [
  'partner.dashboard',
  'partner.bookings',
  'partner.check-in',
  'partner.balance',
  'partner.hours',
  'partner.listings',
  'partner.listings.create',
  'partner.listings.edit',
]

const items = computed<NavItem[]>(() =>
  closed.value
    ? [messagesItem.value, { label: 'Ma fiche', to: { name: 'partner.profile' }, icon: Store, tab: true }]
    : showcase.value
    ? [
        {
          label: 'Mes vidéos',
          short: 'Vidéos',
          to: { name: 'partner.videos' },
          icon: Clapperboard,
          tab: true,
        },
        messagesItem.value,
        { label: 'À la une', to: { name: 'partner.spotlight' }, icon: Crown, tab: true },
        { label: 'Ma fiche', to: { name: 'partner.profile' }, icon: Store, tab: true },
      ]
    : [
        // Phone tab bar: home, bookings, the arrival scanner (used at the door), messages.
        {
          label: 'Tableau de bord',
          short: 'Accueil',
          to: { name: 'partner.dashboard' },
          icon: LayoutDashboard,
          tab: true,
        },
        { label: 'Réservations', to: { name: 'partner.bookings' }, icon: ReceiptText, tab: true },
        {
          label: 'Arrivées (scanner)',
          short: 'Scanner',
          to: { name: 'partner.check-in' },
          icon: ScanLine,
          tab: true,
        },
        messagesItem.value,
        { label: 'Mes offres', to: { name: 'partner.listings' }, icon: Package },
        { label: 'Mon solde', to: { name: 'partner.balance' }, icon: Wallet },
        { label: 'Ma fiche', to: { name: 'partner.profile' }, icon: Store },
        { label: 'Mes horaires', to: { name: 'partner.hours' }, icon: Clock3 },
        ...(videoOn.value
          ? [
              { label: 'Mes vidéos', to: { name: 'partner.videos' }, icon: Clapperboard },
              { label: 'À la une', to: { name: 'partner.spotlight' }, icon: Crown },
            ]
          : []),
      ],
)

watch(
  () => auth.user?.id,
  () => {
    forget()
    load()
  },
  { immediate: true },
)
watch(
  [closed, showcase, videoOn, () => route.name],
  ([isClosed, isShowcase, hasVideo, name]) => {
    const page = String(name)
    if (isClosed) {
      if (BOOKING_PAGES.includes(page) || VIDEO_PAGES.includes(page))
        router.replace({ name: 'partner.profile' })
    } else if (isShowcase && BOOKING_PAGES.includes(page)) router.replace({ name: 'partner.videos' })
    else if (!hasVideo && VIDEO_PAGES.includes(page)) router.replace({ name: 'partner.dashboard' })
  },
  { immediate: true },
)
</script>

<template>
  <AppShell area="Partenaire" :items="items">
    <template v-if="closed && appLabel" #notice>
      <div class="alert-info mb-6 flex flex-wrap items-center justify-between gap-3">
        <p>
          Votre établissement n’est pas ouvert sur <strong>{{ appLabel }}</strong>. Contactez
          l’équipe KiffUp pour l’activer.
        </p>
        <a v-if="otherApp && otherAppLink" :href="otherAppLink" class="btn-primary px-4 py-2 text-sm">
          Ouvrir {{ APP_LABELS[otherApp] }}
        </a>
      </div>
    </template>
  </AppShell>
</template>
