import { afterEach, expect, it, vi } from 'vitest'
import { applyMotion, getMotion, isReduced, setMotion } from './motion'

const system = (matches: boolean) => vi.spyOn(window, 'matchMedia').mockImplementation(media => ({ matches, media }) as MediaQueryList)

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  applyMotion('full')
})

it('suit le réglage de l’appareil par défaut', () => {
  system(true)
  applyMotion()
  expect(getMotion()).toBe('auto')
  expect(isReduced()).toBe(true)
})

it('le choix du joueur passe avant celui de l’appareil, et il est retenu', () => {
  system(true)
  setMotion('full')
  expect(isReduced()).toBe(false)
  expect(getMotion()).toBe('full')
  system(false)
  setMotion('reduced')
  expect(isReduced()).toBe(true)
})
