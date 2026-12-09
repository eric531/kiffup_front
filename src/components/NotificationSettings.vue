<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { BellRing, MessageCircle } from 'lucide-vue-next'
import { disablePush, enablePush, pushEnabled, pushKey, pushPermission } from '@/lib/push'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'

/** Customer account: the phone notifications of this browser and the KiffUp offers on WhatsApp. */
const auth = useAuthStore()
const toast = useToast()

const available = ref(false)
const checked = ref(false)
const enabled = ref(false)
const busy = ref(false)
const permission = ref(pushPermission())
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)

onMounted(async () => {
  available.value = permission.value !== 'unsupported' && (await pushKey()) !== null
  enabled.value = await pushEnabled()
  checked.value = true
})

const pushHint = computed(() => {
  if (permission.value === 'unsupported') {
    return ios
      ? 'Sur iPhone, installe d’abord KiffUp sur ton écran d’accueil (Partager › « Sur l’écran d’accueil »), puis active-les ici.'
      : 'Ce navigateur ne reçoit pas les notifications.'
  }
  if (checked.value && !available.value && permission.value === 'default') {
    return 'Bientôt disponible sur KiffUp.'
  }
  if (permission.value === 'denied') {
    return 'Tu as bloqué les notifications de KiffUp : réactive-les dans les réglages de ton navigateur.'
  }
  return 'Ta nouvelle vidéo Vitrine du jour, les nouveautés et les soirées près de chez toi. Une par jour au plus.'
})

async function togglePush() {
  busy.value = true
  try {
    if (enabled.value) {
      await disablePush()
      enabled.value = false
    } else {
      enabled.value = await enablePush()
      permission.value = pushPermission()
      if (!enabled.value && permission.value === 'denied') toast.error(pushHint.value)
    }
  } finally {
    busy.value = false
  }
}

const whatsapp = computed(() => auth.user?.marketing_whatsapp === true)

async function toggleWhatsapp() {
  busy.value = true
  try {
    await auth.setWhatsappOffers(!whatsapp.value)
    toast.success(
      whatsapp.value
        ? 'C’est noté : tu recevras nos bons plans sur WhatsApp.'
        : 'C’est noté : plus de bons plans sur WhatsApp.',
    )
  } catch {
    toast.error('Impossible d’enregistrer ton choix. Réessaie dans un instant.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="card space-y-4 p-5 sm:p-6">
    <p class="font-display text-lg font-bold">Notifications</p>

    <div class="flex items-start gap-3">
      <BellRing class="mt-0.5 size-5 shrink-0 text-brand-600" />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold">Notifications sur ce téléphone</p>
        <p class="text-xs text-muted">{{ pushHint }}</p>
      </div>
      <button
        v-if="available && permission !== 'denied'"
        type="button"
        role="switch"
        :aria-checked="enabled"
        aria-label="Notifications sur ce téléphone"
        class="relative h-7 w-12 shrink-0 rounded-full transition"
        :class="enabled ? 'bg-brand-600' : 'bg-stone-300'"
        :disabled="busy"
        @click="togglePush"
      >
        <span
          class="absolute top-1 left-1 size-5 rounded-full bg-white shadow transition"
          :class="enabled ? 'translate-x-5' : ''"
        />
      </button>
    </div>

    <div class="flex items-start gap-3 border-t border-stone-100 pt-4">
      <MessageCircle class="mt-0.5 size-5 shrink-0 text-emerald-600" />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold">Bons plans sur WhatsApp</p>
        <p class="text-xs text-muted">
          Soirées, nouveautés et offres : 2 messages par semaine au plus, sur ton numéro de
          connexion. Tu arrêtes quand tu veux.
        </p>
      </div>
      <button
        type="button"
        role="switch"
        :aria-checked="whatsapp"
        aria-label="Bons plans sur WhatsApp"
        class="relative h-7 w-12 shrink-0 rounded-full transition"
        :class="whatsapp ? 'bg-emerald-600' : 'bg-stone-300'"
        :disabled="busy"
        @click="toggleWhatsapp"
      >
        <span
          class="absolute top-1 left-1 size-5 rounded-full bg-white shadow transition"
          :class="whatsapp ? 'translate-x-5' : ''"
        />
      </button>
    </div>
  </div>
</template>
