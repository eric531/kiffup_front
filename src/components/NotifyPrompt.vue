<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { BellRing, Check, MessageCircle, X } from 'lucide-vue-next'
import { enablePush, pushKey, pushPermission } from '@/lib/push'
import { useAuthStore } from '@/stores/auth'

/**
 * Invitation to be told what is new: the phone notifications where the phone allows them, the
 * KiffUp offers on WhatsApp otherwise (iPhone without the app installed) for a logged-in customer.
 * Shown at a good moment (after a few videos, after opening a Vitrine video), never at arrival:
 * a refused notification dialog cannot be shown again. Three times at most, three days apart.
 */
// paused: another invitation is on screen (install the app): this one waits.
const props = defineProps<{ reason: 'vitrine' | 'videos'; paused?: boolean }>()

const ASKED_KEY = 'kiffup-notify-asked'
const WAIT_DAYS = 3
const MAX_ASKS = 3

const auth = useAuthStore()
const mode = ref<'push' | 'whatsapp' | null>(null)
const busy = ref(false)
const done = ref(false)
const closed = ref(false)

interface Asked {
  at: number
  count: number
}

function readAsked(): Asked {
  try {
    const value = JSON.parse(localStorage.getItem(ASKED_KEY) ?? 'null') as Asked | null
    return value && typeof value.at === 'number' ? value : { at: 0, count: 0 }
  } catch {
    return { at: 0, count: 0 }
  }
}

function remember(): void {
  const asked = readAsked()
  try {
    localStorage.setItem(ASKED_KEY, JSON.stringify({ at: Date.now(), count: asked.count + 1 }))
  } catch {
    // Private mode: asked again next time, nothing more.
  }
}

onMounted(async () => {
  const asked = readAsked()
  if (asked.count >= MAX_ASKS || Date.now() - asked.at < WAIT_DAYS * 86_400_000) return
  const permission = pushPermission()
  if (permission === 'default' && (await pushKey())) {
    mode.value = 'push'
  } else if (
    permission !== 'granted' &&
    auth.isCustomer &&
    (auth.user?.marketing_whatsapp ?? null) === null
  ) {
    mode.value = 'whatsapp'
  }
})

const visible = computed(() => mode.value !== null && !closed.value && !props.paused)

const title = computed(() => {
  if (done.value) return 'C’est noté ✅'
  if (mode.value === 'whatsapp') return 'Les bons plans sur WhatsApp ?'
  return props.reason === 'vitrine' ? 'On te prévient demain ? 🔔' : 'Ne rate rien sur KiffUp 🔔'
})

const text = computed(() => {
  if (done.value) {
    return mode.value === 'whatsapp'
      ? 'Tu peux arrêter à tout moment depuis ton compte.'
      : 'Tu peux les couper à tout moment depuis ton compte.'
  }
  if (mode.value === 'whatsapp') {
    return 'Soirées, nouveautés, offres : 2 messages par semaine au plus. Tu arrêtes quand tu veux.'
  }
  return props.reason === 'vitrine'
    ? 'Une nouvelle vidéo Vitrine t’attend chaque jour. Une notification par jour au plus.'
    : 'Nouvelles vidéos, soirées et bons plans près de chez toi. Une notification par jour au plus.'
})

async function accept() {
  busy.value = true
  remember()
  try {
    const ok =
      mode.value === 'whatsapp'
        ? await auth.setWhatsappOffers(true).then(() => true)
        : await enablePush()
    if (!ok) {
      closed.value = true
      return
    }
    done.value = true
    setTimeout(() => (closed.value = true), 2500)
  } catch {
    closed.value = true
  } finally {
    busy.value = false
  }
}

function later() {
  remember()
  closed.value = true
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-200 ease-in"
    leave-to-class="translate-y-4 opacity-0"
  >
    <aside
      v-if="visible"
      class="fixed inset-x-3 bottom-[calc(var(--tabbar)+0.75rem)] z-30 flex items-start gap-3 rounded-3xl bg-white p-3.5 text-ink shadow-lift ring-1 ring-stone-200 md:inset-x-auto md:right-6 md:bottom-6 md:w-96"
      :aria-label="title"
    >
      <span
        class="grid size-11 shrink-0 place-items-center rounded-2xl"
        :class="
          mode === 'whatsapp' ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-100 text-brand-700'
        "
      >
        <Check v-if="done" class="size-5" />
        <MessageCircle v-else-if="mode === 'whatsapp'" class="size-5" />
        <BellRing v-else class="size-5" />
      </span>
      <div class="min-w-0 flex-1 text-sm">
        <p class="font-semibold">{{ title }}</p>
        <p class="text-xs text-muted">{{ text }}</p>
        <button
          v-if="!done"
          type="button"
          class="btn-primary mt-2 px-4 py-1.5 text-xs"
          :disabled="busy"
          @click="accept"
        >
          {{ mode === 'whatsapp' ? 'Oui, je veux' : 'Activer les notifications' }}
        </button>
      </div>
      <button
        v-if="!done"
        type="button"
        class="grid size-8 shrink-0 place-items-center rounded-full text-stone-500 hover:bg-stone-100"
        aria-label="Plus tard"
        @click="later"
      >
        <X class="size-4" />
      </button>
    </aside>
  </Transition>
</template>
