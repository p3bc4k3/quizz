import { render } from 'preact'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { initAppearance } from './lib/appearance'
import { initMotion } from './lib/motion'

initAppearance()
initMotion()

registerSW({
  onNeedRefresh() {
    if (confirm('Nouvelle version disponible. Recharger ?')) {
      window.location.reload()
    }
  },
  // Une appli gardée ouverte en arrière-plan ne se recharge jamais d'elle-même : on cherche une nouvelle version
  // quand le joueur y revient, sauf pendant un quiz, que le rechargement ferait perdre.
  onRegisteredSW(_url, registration) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && location.pathname !== '/quiz') registration?.update().catch(() => undefined)
    })
  },
  onOfflineReady() {
    console.log('Quiz disponible hors-ligne ✓')
  },
})

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('Élément #root introuvable')

render(<App />, rootEl)
