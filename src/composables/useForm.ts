import { ref } from 'vue'
import { ApiError } from '@/lib/api'
import { useToast } from '@/composables/useToast'

/**
 * Submission state of a form backed by the API: loading flag, global error message
 * and per-field validation errors (from Problem Details "errors").
 * The result is also shown as a notification at the top of the screen (useToast): an error always,
 * a success when the page gives its text (submit(action, { success: '…' })), so nobody has to scroll
 * back up to see what happened.
 */
export function useForm() {
  const processing = ref(false)
  const error = ref<string | null>(null)
  const fieldErrors = ref<Record<string, string[]>>({})
  const toast = useToast()

  async function submit<T>(
    action: () => Promise<T>,
    options: { success?: string } = {},
  ): Promise<T | undefined> {
    processing.value = true
    error.value = null
    fieldErrors.value = {}
    try {
      const result = await action()
      if (options.success) toast.success(options.success)
      return result
    } catch (e) {
      if (e instanceof ApiError) {
        fieldErrors.value = e.errors
        // Validation errors are displayed under each field; other errors at the top of the form.
        if (e.type !== 'validation-error') error.value = e.detail ?? e.message
        const fields = Object.values(e.errors)
        toast.error(
          e.type === 'validation-error'
            ? fields.length === 1
              ? (fields[0]?.[0] ?? 'Un champ est à corriger.')
              : 'Certains champs sont à corriger : ils sont signalés en rouge.'
            : (e.detail ?? e.message),
        )
      } else {
        error.value = 'Une erreur inattendue est survenue.'
        toast.error(error.value)
      }
      return undefined
    } finally {
      processing.value = false
    }
  }

  const fieldError = (field: string) => fieldErrors.value[field]?.[0]

  return { processing, error, fieldErrors, fieldError, submit }
}
