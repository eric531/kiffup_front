<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  BellRing,
  CalendarClock,
  ImagePlus,
  Info,
  Megaphone,
  Pencil,
  Plus,
  Send,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-vue-next'
import PageHeader from '@/components/PageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'
import ListSkeleton from '@/components/ListSkeleton.vue'
import FormField from '@/components/FormField.vue'
import { api, ApiError } from '@/lib/api'
import { formatEventDate, toDateTimeLocal } from '@/lib/format'
import { enablePush, pushEnabled, pushKey, pushPermission } from '@/lib/push'
import { useToast } from '@/composables/useToast'
import {
  CAMPAIGN_APP_LABELS,
  CAMPAIGN_AUDIENCE_LABELS,
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_STATUS_LABELS,
  type Campaign,
  type CampaignApp,
  type CampaignAudience,
  type CampaignChannel,
  type CampaignStatus,
} from '@/types/campaigns'

/**
 * Campaigns of the team: a notification for a holiday, a concert, an offer, sent now or at a set
 * time to the phones that accepted the notifications and, on WhatsApp, to the customers who said yes.
 */
const toast = useToast()

const STATUS_BADGES: Record<CampaignStatus, string> = {
  draft: 'badge-neutral',
  scheduled: 'badge-info',
  sending: 'badge-warning',
  sent: 'badge-success',
  cancelled: 'badge-neutral',
}
const QUICK_LINKS = [
  { label: 'Découvrir', link: '/decouvrir' },
  { label: 'Vitrine', link: '/decouvrir/vitrine' },
  { label: 'Réserver', link: '/reserver' },
]

const channelsLabel = (campaign: Campaign) =>
  campaign.channels.map((channel) => CAMPAIGN_CHANNEL_LABELS[channel]).join(' + ')

const campaigns = ref<Campaign[]>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    campaigns.value = (await api.get<{ data: Campaign[] }>('/api/v1/admin/campaigns')).data
  } finally {
    loading.value = false
  }
}

// ─── Form (new campaign or one not sent yet)
const editing = ref<Campaign | null>(null)
const formOpen = ref(false)
const form = reactive({
  name: '',
  title: '',
  body: '',
  link: '/decouvrir',
  app: 'video' as CampaignApp,
  audience: 'all' as CampaignAudience,
  channels: ['push'] as CampaignChannel[],
  when: 'now' as 'now' | 'schedule',
  scheduled_at: '',
})
const image = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const removeImage = ref(false)
const saving = ref(false)
const errors = ref<Record<string, string[]>>({})
const formError = ref<string | null>(null)

function openForm(campaign: Campaign | null = null) {
  editing.value = campaign
  Object.assign(form, {
    name: campaign?.name ?? '',
    title: campaign?.title ?? '',
    body: campaign?.body ?? '',
    link: campaign?.link ?? '/decouvrir',
    app: campaign?.app ?? 'video',
    audience: campaign?.audience ?? 'all',
    channels: campaign ? [...campaign.channels] : ['push'],
    when: campaign?.scheduled_at ? 'schedule' : 'now',
    scheduled_at: toDateTimeLocal(campaign?.scheduled_at ?? null),
  })
  image.value = null
  imagePreview.value = campaign?.image_url ?? null
  removeImage.value = false
  errors.value = {}
  formError.value = null
  formOpen.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function pickImage(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0] ?? null
  image.value = file
  removeImage.value = false
  imagePreview.value = file ? URL.createObjectURL(file) : null
}

function dropImage() {
  image.value = null
  imagePreview.value = null
  removeImage.value = true
}

/** Outside 9 h – 21 h: people asleep or at work do not like being woken up by a notification. */
const nightWarning = computed(() => {
  if (form.when !== 'schedule' || !form.scheduled_at) return false
  const hour = Number(form.scheduled_at.slice(11, 13))
  return hour < 9 || hour >= 21
})

// ─── Who it reaches now
const estimate = ref<{ push: number; whatsapp: number } | null>(null)
let estimateTimer: ReturnType<typeof setTimeout> | undefined
watch(
  () => [formOpen.value, form.app, form.audience, form.channels.join(',')],
  () => {
    clearTimeout(estimateTimer)
    if (!formOpen.value) return
    estimateTimer = setTimeout(async () => {
      try {
        estimate.value = (
          await api.get<{ data: { push: number; whatsapp: number } }>(
            `/api/v1/admin/campaigns/estimate?app=${form.app}&audience=${form.audience}${form.channels
              .map((c) => `&channels[]=${c}`)
              .join('')}`,
          )
        ).data
      } catch {
        estimate.value = null
      }
    }, 300)
  },
)

async function save(action: 'draft' | 'schedule' | 'now') {
  if (
    action === 'now' &&
    !window.confirm('Envoyer cette campagne maintenant ? Elle partira dans la minute.')
  )
    return
  saving.value = true
  errors.value = {}
  formError.value = null
  const data = new FormData()
  data.append('name', form.name)
  data.append('title', form.title)
  data.append('body', form.body)
  data.append('link', form.link)
  data.append('app', form.app)
  data.append('audience', form.audience)
  form.channels.forEach((c) => data.append('channels[]', c))
  data.append('action', action)
  if (action === 'schedule') data.append('scheduled_at', form.scheduled_at)
  if (image.value) data.append('image', image.value)
  if (removeImage.value) data.append('remove_image', '1')
  try {
    const path = editing.value
      ? `/api/v1/admin/campaigns/${editing.value.id}`
      : '/api/v1/admin/campaigns'
    await api.post(path, data)
    toast.success(
      action === 'draft'
        ? 'Brouillon enregistré.'
        : action === 'now'
          ? 'Campagne partie : elle arrive sur les téléphones dans la minute.'
          : 'Campagne programmée.',
    )
    formOpen.value = false
    await load()
  } catch (e) {
    if (e instanceof ApiError) {
      errors.value = e.errors
      formError.value = Object.keys(e.errors).length ? null : (e.detail ?? e.message)
    } else {
      formError.value = 'Enregistrement impossible. Réessayez.'
    }
  } finally {
    saving.value = false
  }
}

const fieldError = (field: string) => errors.value[field]?.[0]

// ─── Actions on a campaign
async function test(campaign: Campaign) {
  try {
    const result = (
      await api.post<{ data: { push: number; whatsapp: number } }>(
        `/api/v1/admin/campaigns/${campaign.id}/test`,
      )
    ).data
    if (result.push + result.whatsapp === 0) {
      toast.error(
        'Aucun appareil à vous : activez les notifications sur ce téléphone (bouton en haut), puis réessayez.',
      )
    } else {
      toast.success(
        `Test envoyé : ${result.push} notification${result.push > 1 ? 's' : ''}${result.whatsapp ? ' et 1 WhatsApp' : ''}.`,
      )
    }
  } catch (e) {
    toast.error(e instanceof ApiError ? (e.detail ?? e.message) : 'Test impossible.')
  }
}

async function cancel(campaign: Campaign) {
  if (!window.confirm('Annuler l’envoi programmé ? La campagne redevient un brouillon.')) return
  await api.post(`/api/v1/admin/campaigns/${campaign.id}/cancel`)
  await load()
}

async function remove(campaign: Campaign) {
  if (!window.confirm(`Supprimer « ${campaign.name} » ?`)) return
  await api.delete(`/api/v1/admin/campaigns/${campaign.id}`)
  await load()
}

// ─── The team member's own phone, to receive the tests
const ownPush = ref<'unavailable' | 'off' | 'on'>('unavailable')
async function checkOwnPush() {
  if (pushPermission() === 'unsupported' || !(await pushKey())) ownPush.value = 'unavailable'
  else ownPush.value = (await pushEnabled()) ? 'on' : 'off'
}
async function enableOwnPush() {
  if (await enablePush()) {
    ownPush.value = 'on'
    toast.success('Notifications activées sur cet appareil : vos tests y arriveront.')
  } else {
    toast.error('Notifications refusées ou indisponibles sur cet appareil.')
  }
}

onMounted(() => {
  load()
  checkOwnPush()
})
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Campagnes"
      subtitle="Notifications de l’équipe : fêtes, concerts, soirées, bons plans."
      :icon="Megaphone"
    />

    <p
      class="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900"
    >
      <Info class="mt-0.5 size-4 shrink-0" />
      <span>
        Les campagnes partent sur les téléphones qui ont accepté les notifications et, sur WhatsApp,
        aux clients qui ont accepté les bons plans (s’ils n’ont pas les notifications), dans la
        limite des messages WhatsApp par semaine (Paramètres). Les relances automatiques (vidéo
        Vitrine du jour, retours après quelques jours) se règlent dans Paramètres › Relances et
        campagnes.
      </span>
    </p>

    <div class="flex flex-wrap items-center gap-3">
      <button v-if="!formOpen" type="button" class="btn-primary" @click="openForm()">
        <Plus class="size-4" /> Nouvelle campagne
      </button>
      <button v-if="ownPush === 'off'" type="button" class="btn-secondary" @click="enableOwnPush">
        <BellRing class="size-4" /> Recevoir mes tests sur cet appareil
      </button>
      <span v-else-if="ownPush === 'on'" class="badge-success">
        <BellRing class="size-3.5" /> Vos tests arrivent sur cet appareil
      </span>
    </div>

    <!-- Form -->
    <div v-if="formOpen" class="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <form class="card space-y-4 p-5 sm:p-6" @submit.prevent="save(form.when)">
        <div class="flex items-center justify-between">
          <p class="font-display text-lg font-bold">
            {{ editing ? 'Modifier la campagne' : 'Nouvelle campagne' }}
          </p>
          <button
            type="button"
            class="grid size-8 place-items-center rounded-full text-stone-500 hover:bg-stone-100"
            aria-label="Fermer"
            @click="formOpen = false"
          >
            <X class="size-4" />
          </button>
        </div>
        <div v-if="formError" class="alert-error">{{ formError }}</div>

        <FormField label="Nom (pour l’équipe)" for="c-name" :error="fieldError('name')">
          <input
            id="c-name"
            v-model="form.name"
            class="input"
            maxlength="120"
            placeholder="Ex. Fête de l’Indépendance 2027"
            required
          />
        </FormField>
        <FormField
          :label="`Titre (${form.title.length}/80)`"
          for="c-title"
          :error="fieldError('title')"
        >
          <input
            id="c-title"
            v-model="form.title"
            class="input"
            maxlength="80"
            placeholder="Ex. 🎉 Ce soir, on fête l’Indépendance !"
            required
          />
        </FormField>
        <FormField
          :label="`Message (${form.body.length}/240)`"
          for="c-body"
          :error="fieldError('body')"
        >
          <textarea
            id="c-body"
            v-model="form.body"
            class="input min-h-24"
            maxlength="240"
            placeholder="Ex. Concerts, rooftops, plages : les meilleures soirées d’Abidjan sont sur KiffUp."
            required
          />
        </FormField>
        <FormField label="Page ouverte au toucher" for="c-link" :error="fieldError('link')">
          <input
            id="c-link"
            v-model="form.link"
            class="input"
            maxlength="500"
            placeholder="/decouvrir/12 ou l’adresse d’une page du site"
            required
          />
          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="quick in QUICK_LINKS"
              :key="quick.link"
              type="button"
              class="chip"
              :class="
                form.link === quick.link
                  ? 'bg-night-900 text-white'
                  : 'bg-white ring-1 ring-stone-200'
              "
              @click="form.link = quick.link"
            >
              {{ quick.label }}
            </button>
          </div>
          <p class="mt-1 text-xs text-muted">
            Copiez l’adresse d’une vidéo, d’un concert ou d’une offre depuis le site. Une vidéo sans
            image ci-dessous prête sa couverture à la notification.
          </p>
        </FormField>

        <div>
          <p class="label">Image (facultative)</p>
          <div class="flex items-center gap-3">
            <label class="btn-ghost cursor-pointer">
              <ImagePlus class="size-4" /> {{ imagePreview ? 'Changer' : 'Ajouter une image' }}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="sr-only"
                @change="pickImage"
              />
            </label>
            <button v-if="imagePreview" type="button" class="btn-ghost" @click="dropImage">
              <Trash2 class="size-4" /> Retirer
            </button>
          </div>
          <p v-if="fieldError('image')" class="input-error">{{ fieldError('image') }}</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <FormField label="App" for="c-app" :error="fieldError('app')">
            <select id="c-app" v-model="form.app" class="input">
              <option v-for="(label, value) in CAMPAIGN_APP_LABELS" :key="value" :value="value">
                {{ label }}
              </option>
            </select>
          </FormField>
          <FormField label="Public" for="c-audience" :error="fieldError('audience')">
            <select id="c-audience" v-model="form.audience" class="input">
              <option
                v-for="(label, value) in CAMPAIGN_AUDIENCE_LABELS"
                :key="value"
                :value="value"
              >
                {{ label }}
              </option>
            </select>
          </FormField>
        </div>

        <div>
          <p class="label">Canaux</p>
          <div class="flex flex-wrap gap-4">
            <label
              v-for="(label, value) in CAMPAIGN_CHANNEL_LABELS"
              :key="value"
              class="flex items-center gap-2 text-sm"
            >
              <input
                v-model="form.channels"
                type="checkbox"
                class="size-5 accent-brand-600"
                :value="value"
              />
              {{ label }}
            </label>
          </div>
          <p v-if="fieldError('channels')" class="input-error">{{ fieldError('channels') }}</p>
          <p v-if="estimate" class="mt-2 text-sm text-muted">
            Atteindrait aujourd’hui
            <strong class="text-ink">{{ estimate.push }}</strong>
            téléphone{{ estimate.push > 1 ? 's' : '' }}
            <template v-if="form.channels.includes('whatsapp')">
              et <strong class="text-ink">{{ estimate.whatsapp }}</strong> client{{
                estimate.whatsapp > 1 ? 's' : ''
              }}
              sur WhatsApp
            </template>
            .
          </p>
        </div>

        <div>
          <p class="label">Envoi</p>
          <div class="flex flex-wrap gap-4 text-sm">
            <label class="flex items-center gap-2">
              <input v-model="form.when" type="radio" value="now" class="accent-brand-600" />
              Maintenant
            </label>
            <label class="flex items-center gap-2">
              <input v-model="form.when" type="radio" value="schedule" class="accent-brand-600" />
              À une date et une heure
            </label>
          </div>
          <input
            v-if="form.when === 'schedule'"
            v-model="form.scheduled_at"
            type="datetime-local"
            class="input mt-2 sm:w-64"
            required
          />
          <p v-if="fieldError('scheduled_at')" class="input-error">
            {{ fieldError('scheduled_at') }}
          </p>
          <p v-if="nightWarning" class="mt-2 flex items-start gap-2 text-sm text-amber-700">
            <TriangleAlert class="mt-0.5 size-4 shrink-0" />
            Envoi entre 21 h et 9 h : beaucoup coupent les notifications envoyées la nuit.
          </p>
        </div>

        <div class="flex flex-wrap gap-3 pt-2">
          <button type="submit" class="btn-primary" :disabled="saving">
            <component :is="form.when === 'now' ? Send : CalendarClock" class="size-4" />
            {{ form.when === 'now' ? 'Envoyer maintenant' : 'Programmer' }}
          </button>
          <button type="button" class="btn-ghost" :disabled="saving" @click="save('draft')">
            Enregistrer le brouillon
          </button>
        </div>
      </form>

      <!-- What the phone shows -->
      <div class="space-y-2">
        <p class="label">Aperçu sur un téléphone</p>
        <div class="rounded-3xl bg-stone-900 p-3 shadow-lift">
          <div class="rounded-2xl bg-white/95 p-3 text-ink">
            <div class="flex items-center gap-2 text-[11px] text-muted">
              <img src="/icons/icon-192.png" alt="" class="size-4 rounded" />
              KiffUp · maintenant
            </div>
            <p class="mt-1 text-sm font-semibold">{{ form.title || 'Titre de la campagne' }}</p>
            <p class="text-sm text-stone-700">
              {{ form.body || 'Le message apparaît ici, sur deux ou trois lignes.' }}
            </p>
            <img
              v-if="imagePreview"
              :src="imagePreview"
              alt=""
              class="mt-2 aspect-video w-full rounded-xl object-cover"
            />
          </div>
        </div>
        <p class="text-xs text-muted">
          L’image s’affiche en grand sur Android ; l’iPhone montre le titre et le message.
        </p>
      </div>
    </div>

    <!-- List -->
    <ListSkeleton v-if="loading" :rows="3" />
    <EmptyState
      v-else-if="!campaigns.length && !formOpen"
      title="Aucune campagne pour l’instant"
      text="Préparez une notification pour la prochaine fête, un concert ou un bon plan."
      :icon="Megaphone"
    />
    <div v-else-if="campaigns.length" class="space-y-3">
      <article
        v-for="campaign in campaigns"
        :key="campaign.id"
        class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5"
      >
        <img
          v-if="campaign.image_url"
          :src="campaign.image_url"
          alt=""
          class="aspect-video w-full rounded-2xl object-cover sm:w-36"
        />
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-semibold">{{ campaign.name }}</p>
            <span :class="STATUS_BADGES[campaign.status]">
              {{ CAMPAIGN_STATUS_LABELS[campaign.status] }}
            </span>
          </div>
          <p class="text-sm">
            <strong>{{ campaign.title }}</strong> — {{ campaign.body }}
          </p>
          <p class="text-xs text-muted">
            {{ CAMPAIGN_APP_LABELS[campaign.app] }} ·
            {{ CAMPAIGN_AUDIENCE_LABELS[campaign.audience] }} ·
            {{ channelsLabel(campaign) }}
            <template v-if="campaign.sent_at">
              · envoyée le {{ formatEventDate(campaign.sent_at) }}</template
            >
            <template v-else-if="campaign.scheduled_at">
              · prévue le {{ formatEventDate(campaign.scheduled_at) }}</template
            >
          </p>
          <p v-if="campaign.status === 'sent'" class="text-sm">
            <strong>{{ campaign.results.sent }}</strong> envoyée{{
              campaign.results.sent > 1 ? 's' : ''
            }}
            · <strong>{{ campaign.results.opened }}</strong> ouverte{{
              campaign.results.opened > 1 ? 's' : ''
            }}
            <template v-if="campaign.results.rate !== null">
              · <strong>{{ campaign.results.rate }} %</strong> d’ouverture</template
            >
          </p>
        </div>
        <div class="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
          <button type="button" class="btn-ghost text-sm" @click="test(campaign)">
            <Send class="size-4" /> M’envoyer un test
          </button>
          <template v-if="campaign.status === 'draft' || campaign.status === 'scheduled'">
            <button type="button" class="btn-ghost text-sm" @click="openForm(campaign)">
              <Pencil class="size-4" /> Modifier
            </button>
            <button
              v-if="campaign.status === 'scheduled'"
              type="button"
              class="btn-ghost text-sm"
              @click="cancel(campaign)"
            >
              <X class="size-4" /> Annuler l’envoi
            </button>
            <button type="button" class="btn-ghost text-sm text-red-600" @click="remove(campaign)">
              <Trash2 class="size-4" /> Supprimer
            </button>
          </template>
        </div>
      </article>
    </div>
  </div>
</template>
