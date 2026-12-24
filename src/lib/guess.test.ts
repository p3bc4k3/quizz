import { beforeEach, describe, expect, it } from 'vitest'
import { TECHNIQUES, WORDS, wordsOf } from '../data/techniques'
import { bodyPart, compare, techniquesOf, dailyTechnique, hintsFor, loadDaily, saveDaily, searchTechniques, shareText, timeToNextDay } from './guess'

const find = (id: string) => TECHNIQUES.find(t => t.id === id)!
const matches = (a: string, b: string) => compare(find(a), find(b)).map(c => c.match)

describe('techniques', () => {
  it('sont uniques et leurs mots sont tous traduits', () => {
    const ids = TECHNIQUES.map(t => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.flatMap(wordsOf).filter(w => !WORDS[w])).toEqual([])
  })
  it('comptent huit techniques par groupe du Gokyo', () => {
    for (const group of [1, 2, 3, 4, 5]) expect(TECHNIQUES.filter(t => t.gokyo === group)).toHaveLength(8)
  })
  it('ne donnent pas leur nom dans leur description', () => {
    // Mots japonais entiers, hors mots courts qui existent aussi en français
    const leaks = TECHNIQUES.filter(t =>
      wordsOf(t.id).some(w => w.length > 3 && t.description.toLowerCase().split(/[^a-zà-ÿ]+/).includes(w)))
    expect(leaks.map(t => t.id)).toEqual([])
  })
})

describe('compare', () => {
  it('tout est juste pour la bonne technique', () => {
    for (const t of TECHNIQUES) expect(compare(t, t).every(c => c.match === 'good' && !c.arrow)).toBe(true)
  })
  it('distingue juste, proche et faux', () => {
    expect(matches('o-soto-gari', 'uchi-mata')).toEqual(['good', 'near', 'bad', 'bad'])
    expect(matches('hiza-guruma', 'de-ashi-barai')).toEqual(['good', 'good', 'near', 'bad'])
    expect(matches('kesa-gatame', 'seoi-nage')).toEqual(['bad', 'bad', 'bad', 'good'])
  })
  it('oriente vers la réponse', () => {
    const [, gokyo, , words] = compare(find('uchi-mata'), find('o-soto-guruma'))
    expect([gokyo?.arrow, words?.arrow]).toEqual(['up', 'up'])
    expect(compare(find('kesa-gatame'), find('uchi-mata'))[1]?.arrow).toBeUndefined()
  })
  it('reconnaît deux écritures d’un même mot', () => {
    expect(bodyPart(find('koshi-guruma'))).toBe(bodyPart(find('o-goshi')))
  })
})

describe('travail debout ou au sol', () => {
  it('contient la classification du sol, sans les deux techniques interdites', () => {
    const ground = techniquesOf('ne')
    const count = (family: string) => ground.filter(t => t.family === family).length
    expect([count('osaekomi'), count('shime'), count('kansetsu')]).toEqual([10, 11, 9])
    expect(ground.filter(t => t.kata)).toHaveLength(14)
    expect(ground.some(t => t.gokyo)).toBe(false)
    expect(techniquesOf('tachi').some(t => t.kata)).toBe(false)
    expect(techniquesOf('tachi').length + ground.length).toBe(TECHNIQUES.length)
  })
  it('compare les techniques au sol avec le katame-no-kata plutôt que le Gokyo', () => {
    const [family, kata, , words] = compare(find('kesa-gatame'), find('hadaka-jime'), 'ne')
    expect(family?.match).toBe('bad')
    expect(kata).toMatchObject({ label: 'Kata', value: 'Non', match: 'bad' })
    expect(words?.match).toBe('good')
  })
  it('ne propose et ne tire que le travail choisi', () => {
    expect(searchTechniques('kata', [], 'ne').map(t => t.id)).not.toContain('kata-guruma')
    for (let day = 0; day < 100; day++) expect(techniquesOf('ne')).toContain(dailyTechnique('indices', 'ne', day))
  })
  it('sait que kata ne veut pas dire épaule dans kata-juji-jime', () => {
    expect([bodyPart(find('kata-juji-jime')), bodyPart(find('kata-gatame'))]).toEqual(['Aucun', 'Épaule'])
  })
})

describe('recherche', () => {
  it('ignore tirets, espaces et variantes', () => {
    expect(searchTechniques('O soto g')[0]?.id).toBe('o-soto-gari')
    expect(searchTechniques('de ashi harai')[0]?.id).toBe('de-ashi-barai')
    expect(searchTechniques('uchi mata', ['uchi-mata'])).toEqual([])
  })
  it('ne propose rien sans texte, et cherche au début des mots', () => {
    expect(searchTechniques('')).toEqual([])
    expect(searchTechniques(' -')).toEqual([])
    expect(searchTechniques('mata').map(t => t.id)).toContain('uchi-mata')
    expect(searchTechniques('ata')).toEqual([])
  })
})

describe('technique du jour', () => {
  beforeEach(() => localStorage.clear())
  it('est stable et passe par toutes les techniques avant de recommencer', () => {
    const start = TECHNIQUES.length * 380
    const seen = TECHNIQUES.map((_, i) => dailyTechnique('indices', 'tout', start + i).id)
    expect(new Set(seen).size).toBe(TECHNIQUES.length)
    expect(dailyTechnique('indices', 'tout', start + 3).id).toBe(seen[3])
    const other = TECHNIQUES.map((_, i) => dailyTechnique('description', 'tout', start + i).id)
    expect(other).not.toEqual(seen)
    const nextCycle = TECHNIQUES.map((_, i) => dailyTechnique('indices', 'tout', start + TECHNIQUES.length + i).id)
    expect(nextCycle).not.toEqual(seen)
  })
  it('garde les essais du jour et repart de zéro le lendemain', () => {
    saveDaily('indices', 'ne', ['o-goshi'], 100)
    expect(loadDaily('indices', 'ne', 100)).toEqual(['o-goshi'])
    expect(loadDaily('indices', 'ne', 101)).toEqual([])
    expect(loadDaily('indices', 'tachi', 100)).toEqual([])
  })
})

it('débloque trois indices, sans jamais donner le nom complet', () => {
  for (const t of TECHNIQUES) {
    for (const [mode, after] of [['indices', [4, 6, 8]], ['description', [2, 3, 4]]] as const) {
      const hints = hintsFor(mode, t)
      expect(hints.map(h => h.after)).toEqual(after)
      expect(hints.flatMap(h => h.facts).filter(f => f.value.toLowerCase().includes(t.id))).toEqual([])
    }
  }
})

it('compte le temps jusqu’à minuit', () => {
  expect(timeToNextDay(new Date(2026, 11, 24, 18, 17, 51))).toBe('05:42:09')
})

it('partage les essais sans donner la réponse', () => {
  const text = shareText('indices', find('uchi-mata'), ['o-soto-gari', 'uchi-mata'], true)
  expect(text).toContain('Trouvée en 2 essais')
  expect(text).toContain('🟩🟧🟥🟥\n🟩🟩🟩🟩')
  expect(text.toLowerCase()).not.toContain('mata')
})
