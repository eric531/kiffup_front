<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { Ban, Ellipsis, Flag, LoaderCircle, MessageCircle, Send, Trash2, X } from 'lucide-vue-next'
import { api, ApiError } from '@/lib/api'
import { useToast } from '@/composables/useToast'

/**
 * Comments of a video (KiffUp Vidéo), in a sheet over the feed. Everyone reads; a logged-in
 * customer writes, removes its own, reports or blocks an author. Published at once: the API refuses
 * phone numbers, links and forbidden words, and hides a comment reported enough.
 */
interface VideoComment {
  id: number
  body: string
  author: { id: number; name: string }
  mine: boolean
  created_at: string
}

const props = defineProps<{ videoId: number; canWrite: boolean }>()
const emit = defineEmits<{ close: []; count: [count: number]; login: [] }>()

const REASONS: Record<string, string> = {
  insult: 'Insulte ou harcèlement',
  sexual: 'Contenu sexuel',
  spam: 'Spam ou arnaque',
  contact: 'Partage de coordonnées',
  other: 'Autre',
}
const MAX = 500

const toast = useToast()
const comments = ref<VideoComment[]>([])
const hasMore = ref(false)
const loading = ref(true)
const failed = ref(false)
const enabled = ref(true)
const total = ref(0)
const body = ref('')
const sending = ref(false)
const error = ref<string | null>(null)
const menuFor = ref<number | null>(null)
const reportFor = ref<VideoComment | null>(null)
const list = ref<HTMLElement | null>(null)

const title = computed(() =>
  total.value === 0 ? 'Commentaires' : `${total.value} commentaire${total.value > 1 ? 's' : ''}`,
)

async function load(before?: number) {
  loading.value = true
  failed.value = false
  try {
    const response = await api.get<{
      data: VideoComment[]
      has_more: boolean
      meta: { enabled: boolean; count: number }
    }>(`/api/v1/public/discovery/videos/${props.videoId}/comments`, { before })
    comments.value = before ? [...comments.value, ...response.data] : response.data
    hasMore.value = response.has_more
    enabled.value = response.meta.enabled
    total.value = response.meta.count
    emit('count', total.value)
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

async function send() {
  const text = body.value.trim()
  if (!text || sending.value) return
  sending.value = true
  error.value = null
  try {
    const response = await api.post<{ data: VideoComment }>(
      `/api/v1/customer/videos/${props.videoId}/comments`,
      { body: text },
    )
    comments.value = [response.data, ...comments.value]
    total.value += 1
    emit('count', total.value)
    body.value = ''
    await nextTick()
    list.value?.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e) {
    error.value =
      e instanceof ApiError
        ? (Object.values(e.errors)[0]?.[0] ?? e.detail ?? e.message)
        : 'Une erreur inattendue est survenue.'
  } finally {
    sending.value = false
  }
}

async function remove(comment: VideoComment) {
  menuFor.value = null
  try {
    await api.delete(`/api/v1/customer/comments/${comment.id}`)
    comments.value = comments.value.filter((c) => c.id !== comment.id)
    total.value = Math.max(0, total.value - 1)
    emit('count', total.value)
    toast.success('Commentaire supprimé.')
  } catch {
    toast.error('Impossible de supprimer ce commentaire pour le moment.')
  }
}

async function report(reason: string) {
  const comment = reportFor.value
  reportFor.value = null
  if (!comment) return
  try {
    await api.post(`/api/v1/customer/comments/${comment.id}/report`, { reason })
    toast.success('Merci : l’équipe KiffUp va vérifier ce commentaire.')
  } catch (e) {
    toast.error(e instanceof ApiError ? (e.detail ?? e.message) : 'Signalement impossible.')
  }
}

async function block(comment: VideoComment) {
  menuFor.value = null
  try {
    await api.post('/api/v1/customer/comment-blocks', { customer_id: comment.author.id })
    comments.value = comments.value.filter((c) => c.author.id !== comment.author.id)
    toast.success(`${comment.author.name} est bloqué : tu ne verras plus ses commentaires.`)
  } catch {
    toast.error('Blocage impossible pour le moment.')
  }
}

function ago(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.round(hours / 24)
  if (days < 7) return `il y a ${days} j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

onMounted(() => load())
</script>

<template>
  <div
    class="fixed inset-0 z-[80] flex items-end bg-black/50 sm:items-center sm:justify-center"
    @click.self="emit('close')"
  >
    <section
      class="flex h-[75dvh] w-full flex-col rounded-t-4xl bg-white text-ink sm:h-[80dvh] sm:max-w-lg sm:rounded-4xl"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
    >
      <header class="flex items-center justify-between border-b border-stone-100 px-5 py-4">
        <p class="font-display text-lg font-bold">{{ title }}</p>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full bg-stone-100"
          aria-label="Fermer"
          @click="emit('close')"
        >
          <X class="size-5" />
        </button>
      </header>

      <div ref="list" class="flex-1 space-y-4 overflow-y-auto px-5 py-4" @click="menuFor = null">
        <p v-if="failed" class="alert-error">
          Les commentaires ne répondent pas.
          <button type="button" class="font-semibold underline" @click="load()">Réessayer</button>
        </p>

        <div
          v-else-if="!loading && comments.length === 0"
          class="flex h-full flex-col items-center justify-center gap-2 text-center text-muted"
        >
          <MessageCircle class="size-10 text-stone-300" />
          <p class="font-semibold text-ink">
            {{ enabled ? 'Sois le premier à commenter' : 'Aucun commentaire' }}
          </p>
        </div>

        <article v-for="comment in comments" :key="comment.id" class="relative flex gap-3">
          <span
            class="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-sm font-bold text-white"
          >
            {{ comment.author.name.charAt(0) }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs text-muted">
              <span class="font-semibold text-stone-700">{{ comment.author.name }}</span>
              · {{ ago(comment.created_at) }}
            </p>
            <p class="text-sm break-words whitespace-pre-line">{{ comment.body }}</p>
          </div>
          <button
            v-if="canWrite"
            type="button"
            class="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-stone-100"
            :aria-label="`Options du commentaire de ${comment.author.name}`"
            @click.stop="menuFor = menuFor === comment.id ? null : comment.id"
          >
            <Ellipsis class="size-5" />
          </button>
          <div
            v-if="menuFor === comment.id"
            class="absolute top-8 right-0 z-10 w-56 overflow-hidden rounded-2xl border border-stone-200 bg-white text-sm shadow-xl"
            @click.stop
          >
            <button
              v-if="comment.mine"
              type="button"
              class="flex w-full items-center gap-2 px-4 py-3 text-left text-red-700 hover:bg-stone-50"
              @click="remove(comment)"
            >
              <Trash2 class="size-4" /> Supprimer
            </button>
            <template v-else>
              <button
                type="button"
                class="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-stone-50"
                @click="((reportFor = comment), (menuFor = null))"
              >
                <Flag class="size-4" /> Signaler
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-stone-50"
                @click="block(comment)"
              >
                <Ban class="size-4" /> Bloquer {{ comment.author.name }}
              </button>
            </template>
          </div>
        </article>

        <div v-if="loading" class="flex justify-center py-4 text-muted">
          <LoaderCircle class="size-6 animate-spin" />
        </div>
        <button
          v-else-if="hasMore"
          type="button"
          class="btn-ghost w-full text-sm"
          @click="load(comments[comments.length - 1]?.id)"
        >
          Voir les commentaires plus anciens
        </button>
      </div>

      <footer
        class="border-t border-stone-100 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <p v-if="!enabled" class="py-2 text-center text-sm text-muted">
          Les commentaires sont fermés pour le moment.
        </p>
        <button
          v-else-if="!canWrite"
          type="button"
          class="btn-primary w-full py-3"
          @click="emit('login')"
        >
          Connecte-toi pour commenter
        </button>
        <form v-else class="space-y-1" @submit.prevent="send">
          <div class="flex items-end gap-2">
            <textarea
              v-model="body"
              class="input max-h-32 min-h-11 flex-1 resize-none py-2.5"
              rows="1"
              :maxlength="MAX"
              placeholder="Ajoute un commentaire…"
              aria-label="Ton commentaire"
              @keydown.enter.exact.prevent="send"
            />
            <button
              type="submit"
              class="btn-primary grid size-11 shrink-0 place-items-center p-0"
              :disabled="!body.trim() || sending"
              aria-label="Publier"
            >
              <LoaderCircle v-if="sending" class="size-5 animate-spin" />
              <Send v-else class="size-5" />
            </button>
          </div>
          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
          <p v-else class="text-xs text-muted">
            Reste respectueux · pas de numéro ni de lien
            <span v-if="body.length > MAX - 100"> · {{ MAX - body.length }} caractères</span>
          </p>
        </form>
      </footer>
    </section>

    <!-- Report: the reason -->
    <div
      v-if="reportFor"
      class="fixed inset-0 z-[90] flex items-end bg-black/40 sm:items-center sm:justify-center"
      @click.self="reportFor = null"
    >
      <div
        class="w-full space-y-3 rounded-t-4xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-ink sm:max-w-md sm:rounded-4xl sm:pb-6"
      >
        <p class="font-display text-lg font-bold">Signaler ce commentaire</p>
        <button
          v-for="(label, value) in REASONS"
          :key="value"
          type="button"
          class="w-full rounded-2xl border border-stone-200 px-4 py-3 text-left text-sm hover:bg-stone-50"
          @click="report(value)"
        >
          {{ label }}
        </button>
        <button type="button" class="btn-ghost w-full" @click="reportFor = null">Annuler</button>
      </div>
    </div>
  </div>
</template>
