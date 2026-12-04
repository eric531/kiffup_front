/**
 * Random id kept on the phone: counts the visits (lib/visits) and the Vitrine videos of a visitor
 * without an account (many phones share one IP address on mobile networks). Stored hashed by the
 * server, never shared.
 */
const DEVICE_KEY = 'kiffup-device'

let memoryDevice: string | null = null

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

export function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id) {
      id = randomId()
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch {
    // Private mode or blocked storage: one id for this page only.
    return (memoryDevice ??= randomId())
  }
}
