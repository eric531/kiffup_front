import { readonly, ref } from 'vue'

/**
 * Notifications shown at the top of the screen whatever the scroll (ToastStack.vue): the result of a
 * form or an action is seen without going back up the page.
 */
export type ToastKind = 'success' | 'error' | 'info'
export interface Toast {
  id: number
  kind: ToastKind
  text: string
}

const toasts = ref<Toast[]>([])
let nextId = 1

function show(kind: ToastKind, text: string, duration = kind === 'error' ? 6000 : 3500) {
  // The same text twice in a row (double tap): shown once.
  if (toasts.value.some((t) => t.text === text && t.kind === kind)) return
  const id = nextId++
  toasts.value = [...toasts.value.slice(-2), { id, kind, text }]
  setTimeout(() => dismiss(id), duration)
}

function dismiss(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    success: (text: string) => show('success', text),
    error: (text: string) => show('error', text),
    info: (text: string) => show('info', text),
    dismiss,
  }
}
