<script setup lang="ts">
import { Store, UserRound } from 'lucide-vue-next'

/**
 * Top of the login screens: customer or partner/team, one tap apart. The customer logs in with a
 * WhatsApp code, the partner and the team with a number and a password.
 */
defineProps<{ current: 'customer' | 'partner' }>()
</script>

<template>
  <nav
    class="mx-auto mb-7 grid w-full max-w-sm grid-cols-2 gap-1 rounded-full glass p-1 text-sm font-semibold"
    aria-label="Type de compte"
  >
    <RouterLink
      :to="{ name: 'customer-login' }"
      replace
      class="flex items-center justify-center gap-2 rounded-full px-3 py-2.5 transition"
      :class="current === 'customer' ? 'bg-white text-night-900 shadow' : 'text-white/75'"
      :aria-current="current === 'customer' ? 'page' : undefined"
    >
      <UserRound class="size-4" /> Client
    </RouterLink>
    <RouterLink
      :to="{ name: 'login' }"
      replace
      class="flex items-center justify-center gap-2 rounded-full px-3 py-2.5 transition"
      :class="current === 'partner' ? 'bg-white text-night-900 shadow' : 'text-white/75'"
      :aria-current="current === 'partner' ? 'page' : undefined"
    >
      <Store class="size-4" /> Partenaire
    </RouterLink>
  </nav>
</template>
