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
  onOfflineReady() {
    console.log('Quiz disponible hors-ligne ✓')
  },
})

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('Élément #root introuvable')

render(<App />, rootEl)
