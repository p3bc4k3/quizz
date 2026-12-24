import { readStorage, writeStorage } from './storage'

export type Appearance = 'auto' | 'light' | 'dark'
const KEY = 'appearance'
const systemLight = () => window.matchMedia?.('(prefers-color-scheme: light)')

export function getAppearance(): Appearance {
  const value = readStorage(KEY)
  return value === 'light' || value === 'dark' ? value : 'auto'
}

export function applyAppearance(choice: Appearance = getAppearance()): void {
  const light = choice === 'light' || (choice === 'auto' && systemLight()?.matches)
  document.documentElement.dataset.theme = light ? 'light' : 'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#F6F2E9' : '#14141B')
}

export function setAppearance(choice: Appearance): void {
  writeStorage(KEY, choice)
  applyAppearance(choice)
}

/** Applique le réglage et suit les changements du téléphone en mode automatique. */
export function initAppearance(): void {
  applyAppearance()
  systemLight()?.addEventListener('change', () => applyAppearance())
}
