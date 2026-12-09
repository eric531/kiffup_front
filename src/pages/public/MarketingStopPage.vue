<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { BellOff, LoaderCircle } from 'lucide-vue-next'
import BrandLogo from '@/components/BrandLogo.vue'
import StageBackdrop from '@/components/StageBackdrop.vue'
import { api } from '@/lib/api'

/** "Ne plus recevoir les bons plans KiffUp" link of the WhatsApp messages: one tap, no login. */
const route = useRoute()
const state = ref<'loading' | 'done' | 'invalid'>('loading')

onMounted(async () => {
  try {
    await api.post('/api/v1/public/marketing/stop', { u: Number(route.query.u), t: route.query.t })
    state.value = 'done'
  } catch {
    state.value = 'invalid'
  }
})
</script>

<template>
  <div
    class="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center text-white"
  >
    <StageBackdrop />
    <RouterLink :to="{ name: 'home' }" class="absolute top-6 left-1/2 -translate-x-1/2">
      <BrandLogo />
    </RouterLink>
    <LoaderCircle v-if="state === 'loading'" class="size-8 animate-spin text-white/70" />
    <template v-else>
      <span class="grid size-16 place-items-center rounded-3xl bg-white/10">
        <BellOff class="size-7" />
      </span>
      <h1 class="mt-5 text-2xl font-bold sm:text-3xl">
        {{ state === 'done' ? 'C’est noté.' : 'Ce lien n’est pas valide.' }}
      </h1>
      <p class="mt-2 max-w-md text-white/70">
        {{
          state === 'done'
            ? 'Tu ne recevras plus les bons plans KiffUp sur WhatsApp. Tes confirmations de réservation et tes codes de connexion, eux, continuent d’arriver.'
            : 'Pour ne plus recevoir nos bons plans, connecte-toi et coupe-les dans ton compte, onglet Profil.'
        }}
      </p>
      <RouterLink
        :to="{ name: 'account', query: { onglet: 'profil' } }"
        class="btn-primary mt-8 px-7 py-3.5"
      >
        Gérer mes notifications
      </RouterLink>
    </template>
  </div>
</template>
