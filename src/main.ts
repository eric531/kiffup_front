import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import './assets/main.css'

import { createApp, watch } from 'vue'
import { createPinia } from 'pinia'
import { createHead } from '@unhead/vue/client'

import App from './App.vue'
import router from './router'
import { vReveal } from './directives/reveal'
import { APP } from './lib/app'
import { trackVisits } from './lib/visits'
import { syncPush, trackOpenedNotifications } from './lib/push'
import { useAuthStore } from './stores/auth'

// Two apps from one site (lib/app.ts): each one installs under its own name.
if (APP !== 'all') {
  document.querySelector('link[rel="manifest"]')?.setAttribute('href', `/manifest-${APP}.json`)
  document
    .querySelector('meta[name="apple-mobile-web-app-title"]')
    ?.setAttribute('content', APP === 'video' ? 'KiffUp' : 'KiffUp Résa')
}

const app = createApp(App)

app.use(createPinia())
app.use(createHead())
app.use(router)
app.directive('reveal', vReveal)
trackVisits(router)
trackOpenedNotifications(router)

app.mount('#app')

// Phone notifications: the subscription follows the account logged in on this browser.
router.isReady().then(() => syncPush())
watch(
  () => useAuthStore().user?.id ?? null,
  () => syncPush(),
)

// Launch screen (index.html): fades out once the first page is ready, after a short minimum so it
// does not flash on a fast connection.
const SPLASH_MIN_MS = 600
router.isReady().finally(() => {
  const splash = document.getElementById('splash')
  if (!splash) return
  const wait = Math.max(0, SPLASH_MIN_MS - performance.now())
  setTimeout(() => {
    splash.classList.add('splash-hidden')
    setTimeout(() => splash.remove(), 400)
  }, wait)
})

// Installed app (PWA): the service worker keeps the built files on the phone and shows a
// "no connection" page offline. Never in development (Vite serves files differently).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
