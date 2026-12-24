import { expect, it } from 'vitest'
import { BELT_LOOK, BELTS, MAIN_LOOK, THEMES } from '../data/themes'
import { BADGES, LEVELS } from '../lib/progress'
import { MESSAGES } from '../pages/ResultPage'
import { figureImages } from './Figure'
import type { FigureLook } from './Figure'
import { ribbonAt } from './MedalDrop'
import { badgeImage } from './Coin'
import { REVISION_CARDS } from '../data/revisionCards'
import { ficheImage } from './Slide'

it('a les images de chaque figurine affichée', () => {
  const still: FigureLook[] = [MAIN_LOOK, BELT_LOOK, ...THEMES.map(t => t.look), { figure: 'champion', belt: 'black' }]
  const live: FigureLook[] = [
    ...still,
    ...BELTS.map(b => ({ ...BELT_LOOK, belt: b.right ?? b.left })),
    ...LEVELS.map(l => ({ ...BELT_LOOK, belt: l.belt })),
    ...MESSAGES.map(m => ({ ...MAIN_LOOK, belt: m.belt })),
  ]
  expect(still.filter(look => !figureImages(look).calm)).toEqual([])
  expect(live.filter(look => !figureImages(look).body || !figureImages(look).sheet)).toEqual([])
})

it('a un visuel pour chaque badge', () => {
  expect(BADGES.filter(b => !badgeImage(b.id))).toEqual([])
  expect(new Set(BADGES.map(b => badgeImage(b.id))).size).toBe(BADGES.length)
})

it('le ruban de la médaille commence hors de l’image, devant la tête, et finit derrière elle', () => {
  expect(ribbonAt(0)).toMatchObject({ aboveHead: true })
  expect(ribbonAt(0).front).toMatch(/^M-8 -320/)
  expect(ribbonAt(1)).toMatchObject({ aboveHead: false })
  expect(ribbonAt(1).front).toMatch(/^M170 292/)
})

it('a une image pour chaque illustration des fiches', () => {
  const arts = REVISION_CARDS.flatMap(c => [c.cover, ...c.slides.flatMap(s => [s.art, ...(s.pictures ?? []).map(p => p[0])])])
  expect(arts.filter(id => id && !ficheImage(id))).toEqual([])
})
