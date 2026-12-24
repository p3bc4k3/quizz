import { readStorage, writeStorage } from './storage'

export type Motion = 'auto' | 'full' | 'reduced'
const KEY = 'motion'
const systemReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')

export function getMotion(): Motion {
  const value = readStorage(KEY)
  return value === 'full' || value === 'reduced' ? value : 'auto'
}

/** Vrai si seuls les petits mouvements utiles sont gardés ; voir la fin de src/index.css. */
export const isReduced = () => document.documentElement.dataset.motion === 'reduced'

export function applyMotion(choice: Motion = getMotion()): void {
  const reduced = choice === 'reduced' || (choice === 'auto' && systemReduced()?.matches)
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
}

export function setMotion(choice: Motion): void {
  writeStorage(KEY, choice)
  applyMotion(choice)
}

/** Applique le réglage et suit celui de l'appareil en mode automatique. */
export function initMotion(): void {
  applyMotion()
  systemReduced()?.addEventListener('change', () => applyMotion())
}
