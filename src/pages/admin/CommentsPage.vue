<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Ban, Eye, EyeOff, MessageCircleMore } from 'lucide-vue-next'
import { api, ApiError } from '@/lib/api'
import { useToast } from '@/composables/useToast'

/**
 * Comments under the videos (KiffUp Vidéo): published at once, hidden when reported enough. The
 * team keeps or hides them, and can stop an author from commenting (its comments are hidden).
 * App stores ask for reports to be handled within 24 hours.
 */
interface ModeratedComment {
  id: number
  body: string
  status: 'visible' | 'hidden' | 'deleted'
  reports: number
  report_reasons: Record<string, number>
  author: { id: number; name: string; phone: string | null; banned: boolean }
  video: { id: number; caption: string | null; partner: string | null }
  moderated_at: string | null
  created_at: string
}

const REASONS: Record<string, string> = {
  insult: 'Insulte',
  sexual: 'Sexuel',
  spam: 'Spam',
  contact: 'Coordonnées',
  other: 'Autre',
}

const toast = useToast()
const tab = ref<'reported' | 'hidden' | 'all'>('reported')
const comments = ref<ModeratedComment[]>([])
const loading = ref(true)
const busy = ref<number | null>(null)

async function load() {
  loading.value = true
  try {
    comments.value = (
      await api.get<{ data: ModeratedComment[] }>('/api/v1/admin/discovery/comments', {
        status: tab.value,
      })
    ).data
  } finally {
    loading.value = false
  }
}

async function decide(comment: ModeratedComment, action: 'hide' | 'restore') {
  busy.value = comment.id
  try {
    const updated = (
      await api.post<{ data: ModeratedComment }>(
        `/api/v1/admin/discovery/comments/${comment.id}/${action}`,
      )
    ).data
    Object.assign(comment, updated)
    toast.success(action === 'hide' ? 'Commentaire masqué.' : 'Commentaire remis en ligne.')
  } catch (e) {
    toast.error(e instanceof ApiError ? (e.detail ?? e.message) : 'Action impossible.')
  } finally {
    busy.value = null
  }
}

async function toggleBan(comment: ModeratedComment) {
  const banned = comment.author.banned
  if (
    !banned &&
    !window.confirm(
      `${comment.author.name} ne pourra plus commenter et tous ses commentaires seront masqués. Continuer ?`,
    )
  )
    return
  busy.value = comment.id
  try {
    const url = `/api/v1/admin/discovery/comment-authors/${comment.author.id}/ban`
    await (banned ? api.delete(url) : api.post(url, {}))
    toast.success(
      banned
        ? `${comment.author.name} peut de nouveau commenter.`
        : `${comment.author.name} ne peut plus commenter.`,
    )
    await load()
  } catch (e) {
    toast.error(e instanceof ApiError ? (e.detail ?? e.message) : 'Action impossible.')
  } finally {
    busy.value = null
  }
}

const format = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
const when = (iso: string) => format.format(new Date(iso))

onMounted(load)
watch(tab, load)
</script>

<template>
  <div>
    <h1 class="font-display text-3xl font-bold">Commentaires</h1>
    <p class="mt-1 text-muted">
      Publiés tout de suite sous les vidéos. Un commentaire assez signalé est masqué en attendant
      votre décision : à traiter sous 24 h.
    </p>

    <div class="mt-6 flex flex-wrap gap-2">
      <button
        v-for="(label, value) in { reported: 'À traiter', hidden: 'Masqués', all: 'Tous' }"
        :key="value"
        type="button"
        class="chip"
        :class="tab === value ? 'bg-night-900 text-white' : 'bg-white'"
        @click="tab = value"
      >
        {{ label }}
      </button>
    </div>

    <p v-if="loading" class="mt-6 text-muted">Chargement…</p>
    <div v-else-if="!comments.length" class="card mt-6 p-8 text-center text-muted">
      <MessageCircleMore class="mx-auto size-8" />
      <p class="mt-2">
        {{ tab === 'reported' ? 'Aucun commentaire à traiter.' : 'Aucun commentaire.' }}
      </p>
    </div>

    <ul v-else class="mt-6 space-y-3">
      <li v-for="comment in comments" :key="comment.id" class="card space-y-3 p-5">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span
            class="chip"
            :class="
              comment.status === 'hidden'
                ? 'bg-red-50 text-red-700'
                : comment.status === 'deleted'
                  ? 'bg-stone-100 text-muted'
                  : 'bg-emerald-50 text-emerald-700'
            "
          >
            {{
              comment.status === 'hidden'
                ? 'Masqué'
                : comment.status === 'deleted'
                  ? 'Supprimé par son auteur'
                  : 'En ligne'
            }}
          </span>
          <span
            v-for="(count, reason) in comment.report_reasons"
            :key="reason"
            class="chip bg-amber-50 text-amber-800"
          >
            {{ REASONS[reason] ?? reason }} × {{ count }}
          </span>
          <span v-if="comment.author.banned" class="chip bg-night-900 text-white">
            Auteur bloqué
          </span>
          <span class="text-muted">{{ when(comment.created_at) }}</span>
        </div>

        <p class="text-sm break-words whitespace-pre-line">{{ comment.body }}</p>

        <p class="text-xs text-muted">
          <strong class="text-stone-700">{{ comment.author.name }}</strong>
          <template v-if="comment.author.phone"> · {{ comment.author.phone }}</template>
          · sous la vidéo de {{ comment.video.partner ?? 'un établissement' }}
          <template v-if="comment.video.caption"> « {{ comment.video.caption }} »</template>
          ·
          <RouterLink
            :to="{ name: 'discover-video', params: { videoId: comment.video.id } }"
            class="font-semibold text-brand-700 underline"
            target="_blank"
          >
            voir la vidéo
          </RouterLink>
        </p>

        <div v-if="comment.status !== 'deleted'" class="flex flex-wrap gap-2">
          <button
            v-if="comment.status === 'visible'"
            type="button"
            class="btn-danger px-3 py-1.5 text-sm"
            :disabled="busy === comment.id"
            @click="decide(comment, 'hide')"
          >
            <EyeOff class="size-4" /> Masquer
          </button>
          <button
            v-else
            type="button"
            class="btn-secondary px-3 py-1.5 text-sm"
            :disabled="busy === comment.id"
            @click="decide(comment, 'restore')"
          >
            <Eye class="size-4" /> Remettre en ligne
          </button>
          <button
            v-if="comment.status === 'visible' && comment.reports > 0"
            type="button"
            class="btn-ghost px-3 py-1.5 text-sm"
            :disabled="busy === comment.id"
            @click="decide(comment, 'restore')"
          >
            Garder (ignorer les signalements)
          </button>
          <button
            type="button"
            class="btn-ghost px-3 py-1.5 text-sm"
            :disabled="busy === comment.id"
            @click="toggleBan(comment)"
          >
            <Ban class="size-4" />
            {{ comment.author.banned ? 'Autoriser de nouveau l’auteur' : 'Bloquer l’auteur' }}
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>
