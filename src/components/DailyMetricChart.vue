<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatShortDate } from '@/lib/format'

/**
 * One figure per day as bars (oldest → newest), e.g. visitors or video views. Hover or tap a bar for
 * the day's figure and its detail.
 */
const props = defineProps<{
  /** label: under the bar and in the header instead of the date (e.g. weeks of a long period). */
  days: { date: string; value: number; detail?: string; label?: string; title?: string }[]
  /** "visiteurs", "vues"…: after the number. */
  unit: string
}>()

const active = ref<number | null>(null)
watch(
  () => props.days,
  () => (active.value = null),
)

const number = new Intl.NumberFormat('fr-FR')
const max = computed(() => Math.max(1, ...props.days.map((d) => d.value)))
const total = computed(() => props.days.reduce((sum, d) => sum + d.value, 0))
const focused = computed(() => (active.value === null ? null : props.days[active.value]))
/** Labels under the bars: all of them up to a month, then about eight. */
const step = computed(() => (props.days.length > 31 ? Math.ceil(props.days.length / 8) : 1))
const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', timeZone: 'Africa/Abidjan' }).format(
    new Date(iso),
  )
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3" aria-live="polite">
      <div>
        <p class="text-xs text-muted">
          {{ focused ? (focused.title ?? formatShortDate(focused.date)) : `Cumul sur la période` }}
        </p>
        <p class="font-display text-2xl font-extrabold tabular-nums">
          {{ number.format(focused ? focused.value : total) }}
          <span class="text-sm font-semibold text-muted">{{ unit }}</span>
        </p>
      </div>
      <p v-if="focused?.detail" class="text-xs text-muted">{{ focused.detail }}</p>
    </div>

    <div
      class="mt-4 flex h-44 items-end"
      :class="days.length > 31 ? 'gap-px' : 'gap-0.5 sm:gap-1'"
      role="list"
      @mouseleave="active = null"
    >
      <button
        v-for="(day, i) in days"
        :key="day.date"
        type="button"
        role="listitem"
        class="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
        :aria-label="`${day.title ?? formatShortDate(day.date)} : ${number.format(day.value)} ${unit}`"
        @mouseenter="active = i"
        @focus="active = i"
        @click="active = active === i ? null : i"
      >
        <span class="relative flex w-full flex-1 items-end">
          <span
            class="bar w-full origin-bottom rounded-t transition-colors"
            :class="
              day.value === 0
                ? 'bg-stone-100'
                : active === i
                  ? 'bg-sunset'
                  : 'bg-gradient-to-t from-brand-400 to-flare-400 opacity-80 group-hover:opacity-100'
            "
            :style="{ height: `${Math.max(3, (day.value / max) * 100)}%` }"
          />
        </span>
        <span
          class="h-3 text-[10px] leading-3 whitespace-nowrap tabular-nums"
          :class="active === i ? 'font-bold text-ink' : 'text-muted'"
          >{{ i % step === 0 || active === i ? (day.label ?? dayLabel(day.date)) : '' }}</span
        >
      </button>
    </div>
  </div>
</template>

<style scoped>
.bar {
  animation: grow 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes grow {
  from {
    transform: scaleY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bar {
    animation: none;
  }
}
</style>
