<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  BellRing,
  Bookmark,
  ChartColumn,
  Clapperboard,
  Crown,
  Download,
  Eye,
  Handshake,
  Heart,
  LogIn,
  MessageCircle,
  MessageSquareText,
  MousePointerClick,
  Play,
  PhoneCall,
  RefreshCw,
  Send,
  Share2,
  ShoppingBag,
  Store,
  UserPlus,
  Users,
} from 'lucide-vue-next'
import { api } from '@/lib/api'
import { APP_LABELS } from '@/lib/app'
import { formatXof } from '@/lib/format'
import type { StatisticsDay, StatisticsOverview } from '@/types/reporting'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import DailyMetricChart from '@/components/DailyMetricChart.vue'

/**
 * Back-office statistics: who is online now, audience of the two apps (in-house measurement), accounts,
 * partners, videos, Vitrine, bookings and messages over the chosen period.
 */
const PERIODS = [
  { days: 1, label: "Aujourd'hui" },
  { days: 7, label: '7 jours' },
  { days: 30, label: '30 jours' },
  { days: 90, label: '90 jours' },
  { days: 365, label: '1 an' },
] as const

const METRICS: {
  key: keyof Omit<StatisticsDay, 'date' | 'visitors_video' | 'visitors_booking'>
  label: string
  unit: string
}[] = [
  { key: 'visitors', label: 'Visiteurs', unit: 'visiteurs' },
  { key: 'page_views', label: 'Pages vues', unit: 'pages' },
  { key: 'video_views', label: 'Vues vidéo', unit: 'vues' },
  { key: 'signups', label: 'Inscriptions', unit: 'clients' },
  { key: 'orders', label: 'Réservations', unit: 'commandes' },
]

const PLATFORMS: Record<string, string> = {
  android: 'Android',
  ios: 'iPhone / iPad',
  desktop: 'Ordinateur',
  other: 'Autre mobile',
}

const days = ref<number>(30)
const metric = ref<(typeof METRICS)[number]['key']>('visitors')
const stats = ref<StatisticsOverview | null>(null)
const loading = ref(true)
const failed = ref(false)
const refreshedAt = ref<Date | null>(null)

const number = new Intl.NumberFormat('fr-FR')
const n = (value: number) => number.format(value)
const percent = (part: number, whole: number) =>
  whole > 0 ? `${Math.round((part / whole) * 100)} %` : '–'

/** Notifications sent: the automatic ones by kind, the team's campaigns together. */
function scenarioLabel(scenario: string): string {
  if (scenario === 'vitrine_daily') return 'Vidéo Vitrine du jour'
  if (scenario === 'campaign') return 'Campagnes de l’équipe'
  const days = /^comeback_(\d+)$/.exec(scenario)?.[1]
  return days ? `Relance après ${days} jours sans visite` : scenario
}

let controller: AbortController | null = null
async function load() {
  controller?.abort()
  const current = (controller = new AbortController())
  loading.value = true
  try {
    stats.value = (
      await api.get<{ data: StatisticsOverview }>(
        '/api/v1/admin/reports/statistics',
        { days: days.value },
        current.signal,
      )
    ).data
    refreshedAt.value = new Date()
    failed.value = false
  } catch {
    // A request replaced by a newer one (period changed) is not a failure.
    if (!current.signal.aborted) failed.value = true
  } finally {
    if (controller === current) loading.value = false
  }
}

// "En ce moment" stays fresh while the page is open.
let timer: number | undefined
onMounted(() => {
  load()
  timer = window.setInterval(() => document.visibilityState === 'visible' && load(), 60_000)
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  controller?.abort()
})
watch(days, load)

const appLabel = (app: string) =>
  app in APP_LABELS ? APP_LABELS[app as keyof typeof APP_LABELS] : 'Site (une seule adresse)'

/** Beyond three months, one bar per week (Monday to Sunday) stays readable on a phone. */
const WEEKLY_AFTER_DAYS = 92
const shortDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Africa/Abidjan',
})

const chartDays = computed(() => {
  const key = metric.value
  const daily = stats.value?.daily ?? []
  if (daily.length <= WEEKLY_AFTER_DAYS) {
    return daily.map((day) => ({
      date: day.date,
      value: day[key],
      detail:
        key === 'visitors' && (day.visitors_video || day.visitors_booking)
          ? `Vidéo ${n(day.visitors_video)} · Réservation ${n(day.visitors_booking)}`
          : undefined,
    }))
  }
  const weeks: { date: string; value: number; label: string; title: string }[] = []
  for (const day of daily) {
    const monday = new Date(`${day.date}T00:00:00Z`).getUTCDay() === 1
    if (!weeks.length || monday) {
      const start = shortDate.format(new Date(`${day.date}T12:00:00Z`))
      weeks.push({ date: day.date, value: 0, label: start, title: `Semaine du ${start}` })
    }
    weeks[weeks.length - 1]!.value += day[key]
  }
  return weeks
})
const chartUnit = computed(() => METRICS.find((m) => m.key === metric.value)?.unit ?? '')

const apps = computed(() =>
  Object.entries(stats.value?.audience.by_app ?? {}).sort((a, b) => b[1].visitors - a[1].visitors),
)
const platforms = computed(() => {
  const all = stats.value?.audience.platforms ?? {}
  const total = Object.values(all).reduce((sum, count) => sum + count, 0)
  return Object.entries(all)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      label: PLATFORMS[key] ?? key,
      count,
      share: total ? count / total : 0,
    }))
})
const onlineKinds = computed(() => {
  const kinds = stats.value?.now.kinds
  if (!kinds) return ''
  return [
    kinds.customers ? `${n(kinds.customers)} client${kinds.customers > 1 ? 's' : ''}` : '',
    kinds.partners ? `${n(kinds.partners)} partenaire${kinds.partners > 1 ? 's' : ''}` : '',
    kinds.staff ? `${n(kinds.staff)} de l'équipe` : '',
  ]
    .filter(Boolean)
    .join(', ')
})
const periodLabel = computed(() =>
  days.value === 1 ? "aujourd'hui" : `sur ${PERIODS.find((p) => p.days === days.value)?.label}`,
)
</script>

<template>
  <div class="space-y-8">
    <PageHeader
      title="Statistiques"
      subtitle="Audience des deux apps, comptes, partenaires, vidéos et réservations."
      :icon="ChartColumn"
    />

    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="period in PERIODS"
        :key="period.days"
        type="button"
        class="chip"
        :class="days === period.days ? 'bg-night-900 text-white' : 'bg-white'"
        :aria-pressed="days === period.days"
        @click="days = period.days"
      >
        {{ period.label }}
      </button>
      <button
        type="button"
        class="btn-ghost ml-auto px-3 py-1.5 text-sm"
        :disabled="loading"
        @click="load"
      >
        <RefreshCw class="size-4" /> Actualiser
      </button>
    </div>

    <p v-if="failed" class="alert-error">Impossible de charger les statistiques pour le moment.</p>
    <div v-if="!stats && !failed" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="i in 8" :key="i" class="skeleton h-28 rounded-3xl" />
    </div>

    <template v-if="stats">
      <!-- Now -->
      <section
        v-reveal
        class="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div class="flex items-center gap-4">
          <span class="relative flex size-3">
            <span
              v-if="stats.now.online"
              class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75"
            />
            <span
              class="relative inline-flex size-3 rounded-full"
              :class="stats.now.online ? 'bg-emerald-500' : 'bg-stone-300'"
            />
          </span>
          <div>
            <p class="text-sm font-medium text-muted">En ce moment</p>
            <p class="font-display text-3xl font-extrabold tabular-nums">
              {{ n(stats.now.online) }}
              <span class="text-base font-semibold text-muted">
                personne{{ stats.now.online > 1 ? 's' : '' }} en ligne
              </span>
            </p>
            <p class="text-sm text-muted">
              <template v-if="stats.now.logged_in">
                dont {{ n(stats.now.logged_in) }} connectée{{ stats.now.logged_in > 1 ? 's' : '' }}
                <template v-if="onlineKinds">({{ onlineKinds }})</template>
              </template>
              <template v-else>Personne n’est connecté à un compte.</template>
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 text-sm">
          <span
            v-for="(count, app) in stats.now.by_app"
            :key="app"
            class="rounded-2xl bg-stone-50 px-3 py-2"
          >
            <span class="text-muted">{{ appLabel(String(app)) }}</span>
            <strong class="ml-2 tabular-nums">{{ n(count) }}</strong>
          </span>
          <span v-if="refreshedAt" class="self-center text-xs text-muted">
            mis à jour à
            {{ refreshedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }}
          </span>
        </div>
      </section>

      <!-- Audience -->
      <section v-reveal class="space-y-3">
        <div>
          <h2 class="font-display text-lg font-bold">Audience {{ periodLabel }}</h2>
          <p class="text-xs text-muted">
            Mesure interne et anonyme, active depuis le 4 décembre 2026. Un visiteur est un
            téléphone ou un ordinateur, compté une fois par app. Une visite se termine après 30
            minutes sans activité.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Visiteurs"
            :value="stats.audience.visitors"
            format="count"
            :icon="Users"
            tone="brand"
            :hint="`${n(stats.audience.today)} aujourd'hui`"
          />
          <StatCard
            label="Visites"
            :value="stats.audience.visits"
            format="count"
            :icon="MousePointerClick"
            tone="flare"
            :hint="
              stats.audience.visitors
                ? `${(stats.audience.visits / stats.audience.visitors).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} par visiteur`
                : undefined
            "
          />
          <StatCard
            label="Pages vues"
            :value="stats.audience.page_views"
            format="count"
            :icon="Eye"
            tone="dusk"
            :hint="
              stats.audience.visits
                ? `${(stats.audience.page_views / stats.audience.visits).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} par visite`
                : undefined
            "
          />
          <StatCard
            label="Comptes actifs"
            :value="stats.audience.logged_in"
            format="count"
            :icon="LogIn"
            tone="emerald"
            hint="Visiteurs connectés à leur compte"
          />
        </div>

        <div class="grid gap-3 lg:grid-cols-2">
          <div class="card p-5">
            <h3 class="font-semibold">Par app</h3>
            <p v-if="!apps.length" class="mt-2 text-sm text-muted">
              Aucune visite mesurée sur la période.
            </p>
            <table v-else class="mt-3 w-full text-sm">
              <thead>
                <tr class="text-left text-xs text-muted">
                  <th class="pb-2 font-medium">App</th>
                  <th class="pb-2 text-right font-medium">Visiteurs</th>
                  <th class="pb-2 text-right font-medium">Visites</th>
                  <th class="pb-2 text-right font-medium">Pages</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr v-for="[app, row] in apps" :key="app">
                  <td class="py-2 font-medium">{{ appLabel(app) }}</td>
                  <td class="py-2 text-right tabular-nums">{{ n(row.visitors) }}</td>
                  <td class="py-2 text-right tabular-nums">{{ n(row.visits) }}</td>
                  <td class="py-2 text-right tabular-nums">{{ n(row.page_views) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="card p-5">
            <div class="flex items-center justify-between gap-3">
              <h3 class="font-semibold">Appareils</h3>
              <span class="flex items-center gap-1.5 text-xs text-muted">
                <Download class="size-3.5" />
                App installée : {{ n(stats.audience.installed) }} ({{
                  percent(stats.audience.installed, stats.audience.visitors)
                }})
              </span>
            </div>
            <p v-if="!platforms.length" class="mt-2 text-sm text-muted">
              Aucune visite mesurée sur la période.
            </p>
            <ul v-else class="mt-3 space-y-2.5">
              <li v-for="platform in platforms" :key="platform.key" class="text-sm">
                <div class="flex justify-between gap-3">
                  <span>{{ platform.label }}</span>
                  <span class="tabular-nums text-muted">
                    {{ n(platform.count) }} · {{ Math.round(platform.share * 100) }} %
                  </span>
                </div>
                <div class="mt-1 h-2 rounded-full bg-stone-100">
                  <div
                    class="h-2 rounded-full bg-brand-500"
                    :style="{ width: `${Math.max(2, platform.share * 100)}%` }"
                  />
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Per day -->
      <section v-if="stats.daily.length > 1" v-reveal class="card space-y-4 p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-lg font-bold">
            {{ stats.daily.length > WEEKLY_AFTER_DAYS ? 'Semaine par semaine' : 'Jour par jour' }}
          </h2>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="m in METRICS"
              :key="m.key"
              type="button"
              class="chip text-xs"
              :class="metric === m.key ? 'bg-night-900 text-white' : 'bg-stone-50'"
              :aria-pressed="metric === m.key"
              @click="metric = m.key"
            >
              {{ m.label }}
            </button>
          </div>
        </div>
        <DailyMetricChart :days="chartDays" :unit="chartUnit" />
        <p v-if="metric === 'video_views'" class="text-xs text-muted">
          Vues comptées par jour depuis le 4 décembre 2026.
        </p>
      </section>

      <!-- Accounts and partners -->
      <div class="grid gap-8 xl:grid-cols-2">
        <section v-reveal class="space-y-3">
          <h2 class="font-display text-lg font-bold">Comptes</h2>
          <div class="grid grid-cols-2 gap-3">
            <StatCard
              label="Clients inscrits"
              :value="stats.accounts.customers"
              format="count"
              :icon="Users"
              tone="brand"
              :hint="
                stats.accounts.customers_inactive
                  ? `dont ${n(stats.accounts.customers_inactive)} désactivé(s)`
                  : 'Au total'
              "
            />
            <StatCard
              label="Nouveaux clients"
              :value="stats.accounts.customers_new"
              format="count"
              :icon="UserPlus"
              tone="emerald"
              :hint="periodLabel"
            />
            <StatCard
              label="Connexions"
              :value="stats.accounts.logged_in"
              format="count"
              :icon="LogIn"
              tone="sky"
              hint="Comptes dont la dernière connexion tombe dans la période"
            />
            <StatCard
              label="Comptes partenaires"
              :value="stats.accounts.partners"
              format="count"
              :icon="Handshake"
              tone="dusk"
              :hint="`${n(stats.accounts.staff)} compte(s) d'administration`"
            />
          </div>
        </section>

        <section v-reveal="100" class="space-y-3">
          <h2 class="font-display text-lg font-bold">Partenaires</h2>
          <div class="grid grid-cols-2 gap-3">
            <StatCard
              label="Partenaires actifs"
              :value="stats.partners.active"
              format="count"
              :icon="Store"
              tone="brand"
              :hint="
                stats.partners.inactive
                  ? `${n(stats.partners.inactive)} désactivé(s)`
                  : `${n(stats.partners.new)} nouveau(x) ${periodLabel}`
              "
            />
            <StatCard
              label="Vidéo seulement"
              :value="stats.partners.video_only"
              format="count"
              :icon="Clapperboard"
              tone="flare"
              hint="Vitrine"
            />
            <StatCard
              label="Vidéo + Réservation"
              :value="stats.partners.both"
              format="count"
              :icon="Handshake"
              tone="emerald"
              :hint="`${n(stats.partners.booking_only)} en réservation seulement`"
            />
            <RouterLink :to="{ name: 'admin.partner-requests' }" class="block">
              <StatCard
                label="Demandes en attente"
                :value="stats.partners.requests_pending"
                format="count"
                :icon="UserPlus"
                :tone="stats.partners.requests_pending ? 'amber' : 'sky'"
                :hint="`${n(stats.partners.requests_new)} reçue(s) ${periodLabel}`"
              />
            </RouterLink>
          </div>
        </section>
      </div>

      <!-- Videos -->
      <section v-reveal class="space-y-3">
        <div>
          <h2 class="font-display text-lg font-bold">Vidéos {{ periodLabel }}</h2>
          <p class="text-xs text-muted">
            {{ n(stats.videos.videos.published) }} vidéo(s) en ligne, de
            {{ n(stats.videos.videos.partners_with_videos) }} partenaire(s) ·
            {{ n(stats.videos.videos.published_new) }} publiée(s) {{ periodLabel }} ·
            {{ n(stats.videos.videos.pending_review) }} en attente de validation
          </p>
        </div>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Vues"
            :value="stats.videos.period.views"
            format="count"
            :icon="Play"
            tone="brand"
            :hint="`${n(stats.videos.totals.views)} depuis le début`"
          />
          <StatCard
            label="Vues jusqu'au bout"
            :value="stats.videos.period.complete_views"
            format="count"
            :icon="Eye"
            tone="dusk"
            :hint="`${percent(stats.videos.period.complete_views, stats.videos.period.views)} des vues`"
          />
          <StatCard
            label="J'aime"
            :value="stats.videos.period.likes"
            format="count"
            :icon="Heart"
            tone="flare"
          />
          <StatCard
            label="Partages"
            :value="stats.videos.period.shares"
            format="count"
            :icon="Share2"
            tone="sky"
          />
          <StatCard
            label="Commentaires"
            :value="stats.videos.period.comments"
            format="count"
            :icon="MessageCircle"
            tone="emerald"
          />
          <StatCard
            label="Contacts"
            :value="stats.videos.period.contacts"
            format="count"
            :icon="PhoneCall"
            tone="amber"
            hint="Appuis sur « Écrire »"
          />
          <StatCard
            label="Clics vers l'offre"
            :value="stats.videos.period.offer_clicks"
            format="count"
            :icon="MousePointerClick"
            tone="brand"
            hint="Appuis sur « Réserver »"
          />
          <StatCard
            label="Favoris"
            :value="stats.videos.period.favorites"
            format="count"
            :icon="Bookmark"
            tone="dusk"
            hint="Vidéos gardées par les clients"
          />
        </div>

        <div v-if="stats.videos.top.length" class="card overflow-x-auto p-5">
          <h3 class="font-semibold">Vidéos les plus vues (depuis leur publication)</h3>
          <table class="mt-3 w-full min-w-[32rem] text-sm">
            <thead>
              <tr class="text-left text-xs text-muted">
                <th class="pb-2 font-medium">Vidéo</th>
                <th class="pb-2 text-right font-medium">Vues</th>
                <th class="pb-2 text-right font-medium">Jusqu'au bout</th>
                <th class="pb-2 text-right font-medium">J'aime</th>
                <th class="pb-2 text-right font-medium">Comm.</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              <tr v-for="video in stats.videos.top" :key="video.id">
                <td class="max-w-64 py-2">
                  <RouterLink
                    :to="{ name: 'discover-video', params: { videoId: video.id } }"
                    target="_blank"
                    class="font-medium hover:underline"
                  >
                    {{ video.partner ?? 'Établissement' }}
                  </RouterLink>
                  <p v-if="video.caption" class="truncate text-xs text-muted">
                    {{ video.caption }}
                  </p>
                </td>
                <td class="py-2 text-right tabular-nums">{{ n(video.views) }}</td>
                <td class="py-2 text-right tabular-nums">
                  {{ percent(video.complete_views, video.views) }}
                </td>
                <td class="py-2 text-right tabular-nums">{{ n(video.likes) }}</td>
                <td class="py-2 text-right tabular-nums">{{ n(video.comments) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Vitrine, bookings, messages -->
      <div class="grid gap-8 xl:grid-cols-3">
        <section v-reveal class="space-y-3">
          <h2 class="font-display text-lg font-bold">Vitrine</h2>
          <div class="grid grid-cols-2 gap-3 xl:grid-cols-1">
            <StatCard
              label="Pass actifs"
              :value="stats.videos.vitrine.active_passes"
              format="count"
              :icon="Crown"
              tone="amber"
              hint="En ce moment"
            />
            <StatCard
              label="Pass vendus"
              :value="stats.videos.vitrine.passes_sold"
              format="count"
              :icon="ShoppingBag"
              tone="emerald"
              :hint="`${formatXof(stats.videos.vitrine.passes_amount)} ${periodLabel}`"
            />
            <StatCard
              label="Vidéos Vitrine ouvertes"
              :value="stats.videos.vitrine.opened"
              format="count"
              :icon="Eye"
              tone="dusk"
              hint="Par des clients connectés"
            />
          </div>
        </section>

        <section v-reveal="100" class="space-y-3">
          <h2 class="font-display text-lg font-bold">Réservations</h2>
          <div class="grid grid-cols-2 gap-3 xl:grid-cols-1">
            <StatCard
              label="Commandes payées"
              :value="stats.bookings.orders"
              format="count"
              :icon="ShoppingBag"
              tone="brand"
              :hint="periodLabel"
            />
            <StatCard
              label="Encaissé"
              :value="stats.bookings.revenue"
              :icon="ShoppingBag"
              tone="emerald"
              :hint="periodLabel"
            />
          </div>
        </section>

        <section v-reveal="200" class="space-y-3">
          <h2 class="font-display text-lg font-bold">Messagerie</h2>
          <div class="grid grid-cols-2 gap-3 xl:grid-cols-1">
            <StatCard
              label="Nouvelles conversations"
              :value="stats.messaging.conversations_new"
              format="count"
              :icon="MessageSquareText"
              tone="sky"
              :hint="periodLabel"
            />
            <StatCard
              label="Messages envoyés"
              :value="stats.messaging.messages"
              format="count"
              :icon="MessageCircle"
              tone="flare"
              :hint="`${n(stats.messaging.from_customers)} de clients, ${n(stats.messaging.from_partners)} de partenaires`"
            />
          </div>
        </section>
      </div>

      <!-- Notifications that bring people back -->
      <section v-if="stats.notifications" v-reveal class="space-y-3">
        <div class="flex flex-wrap items-end justify-between gap-2">
          <h2 class="font-display text-lg font-bold">Notifications</h2>
          <RouterLink
            :to="{ name: 'admin.campaigns' }"
            class="text-sm font-semibold text-brand-700"
          >
            Campagnes →
          </RouterLink>
        </div>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Téléphones abonnés"
            :value="stats.notifications.subscribers.total"
            format="count"
            :icon="BellRing"
            tone="brand"
            :hint="`+${n(stats.notifications.subscribers.new)} ${periodLabel} · ${n(stats.notifications.subscribers.android)} Android, ${n(stats.notifications.subscribers.ios)} iPhone`"
          />
          <StatCard
            label="Bons plans WhatsApp acceptés"
            :value="stats.notifications.whatsapp_opted_in"
            format="count"
            :icon="MessageCircle"
            tone="emerald"
            hint="Clients"
          />
          <StatCard
            label="Notifications envoyées"
            :value="stats.notifications.sent"
            format="count"
            :icon="Send"
            tone="sky"
            :hint="`${n(stats.notifications.campaigns_sent)} campagne${stats.notifications.campaigns_sent > 1 ? 's' : ''} ${periodLabel}`"
          />
          <StatCard
            label="Ouvertes"
            :value="stats.notifications.opened"
            format="count"
            :icon="MousePointerClick"
            tone="flare"
            :hint="`${percent(stats.notifications.opened, stats.notifications.sent)} des envoyées`"
          />
        </div>
        <div v-if="stats.notifications.scenarios.length" class="card overflow-x-auto p-4 sm:p-5">
          <table class="w-full text-sm">
            <thead class="text-left text-xs text-muted">
              <tr>
                <th class="pb-2 font-medium">Message</th>
                <th class="pb-2 text-right font-medium">Envoyés</th>
                <th class="pb-2 text-right font-medium">Ouverts</th>
                <th class="pb-2 text-right font-medium">Taux</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              <tr v-for="row in stats.notifications.scenarios" :key="row.scenario">
                <td class="py-2">{{ scenarioLabel(row.scenario) }}</td>
                <td class="py-2 text-right tabular-nums">{{ n(row.sent) }}</td>
                <td class="py-2 text-right tabular-nums">{{ n(row.opened) }}</td>
                <td class="py-2 text-right tabular-nums">{{ percent(row.opened, row.sent) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
