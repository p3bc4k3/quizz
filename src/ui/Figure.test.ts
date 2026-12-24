import { expect, it } from 'vitest'
import { BELT_LOOK, BELTS, MAIN_LOOK, THEMES } from '../data/themes'
import { MESSAGES, moodOf } from '../pages/ResultPage'
import { figureLayers } from './Figure'

it('a une image pour chaque calque de personnage affiché', () => {
  const missing: string[] = []
  const check = (...args: Parameters<typeof figureLayers>) => {
    if (figureLayers(...args).some(l => !l.src)) missing.push(JSON.stringify(args))
  }
  for (const look of [MAIN_LOOK, BELT_LOOK, ...THEMES.map(t => t.look)]) {
    for (const mood of ['calm', 'happy', 'sad'] as const) check(look, mood)
  }
  for (const b of BELTS) check({ ...BELT_LOOK, belt: b.right ?? b.left })
  for (const m of MESSAGES) check({ ...MAIN_LOOK, belt: m.belt }, moodOf(m.min))
  expect(missing).toEqual([])
})
