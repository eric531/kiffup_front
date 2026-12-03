<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

/** The notifications of useToast, under the header, visible whatever the scroll. */
const { toasts, dismiss } = useToast()
const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-[calc(4.25rem+env(safe-area-inset-top))] z-[90] flex flex-col items-center gap-2 px-3"
    aria-live="polite"
    aria-atomic="false"
  >
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="-translate-y-3 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :role="toast.kind === 'error' ? 'alert' : 'status'"
        class="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lift ring-1"
        :class="{
          'bg-emerald-600 text-white ring-emerald-700/30': toast.kind === 'success',
          'bg-red-600 text-white ring-red-700/30': toast.kind === 'error',
          'bg-night-900 text-white ring-white/10': toast.kind === 'info',
        }"
      >
        <component :is="ICONS[toast.kind]" class="mt-0.5 size-5 shrink-0" />
        <p class="min-w-0 flex-1">{{ toast.text }}</p>
        <button
          type="button"
          class="-m-1 grid size-7 shrink-0 place-items-center rounded-full hover:bg-white/15"
          aria-label="Fermer"
          @click="dismiss(toast.id)"
        >
          <X class="size-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
