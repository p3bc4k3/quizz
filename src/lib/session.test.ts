import { describe, expect, it } from 'vitest'
import { ALL_QUESTIONS } from '../data/questions'
import { Category, Level } from '../types/quiz'
import { shuffle } from './random'
import { buildSession, describeConfig, getFormats, getPool, pickQuestions, shuffleOptions } from './session'

describe('shuffle', () => {
  it('garde tous les éléments sans modifier la liste', () => {
    const source = [1, 2, 3, 4, 5]
    expect([...shuffle(source)].sort()).toEqual(source)
    expect(source).toEqual([1, 2, 3, 4, 5])
  })

  it('donne la même chance à chaque position', () => {
    const items = Array.from({ length: 20 }, (_, i) => i)
    const first = new Array<number>(20).fill(0)
    const runs = 20_000
    for (let i = 0; i < runs; i++) {
      const winner = shuffle(items)[0] as number
      first[winner] = (first[winner] ?? 0) + 1
    }
    // 1 000 attendus, écart type d'environ 31 : la marge couvre plus de 6 écarts types.
    for (const count of first) expect(Math.abs(count - runs / 20)).toBeLessThan(200)
  })
})

describe('shuffleOptions', () => {
  it('suit la bonne réponse et la répartit entre A, B, C et D', () => {
    const question = ALL_QUESTIONS[0]!
    const answer = question.options[question.correctIndex]
    const positions = new Set<number>()
    for (let i = 0; i < 200; i++) {
      const mixed = shuffleOptions(question)
      expect(mixed.options[mixed.correctIndex]).toBe(answer)
      expect([...mixed.options].sort()).toEqual([...question.options].sort())
      positions.add(mixed.correctIndex)
    }
    expect(positions.size).toBe(4)
  })
})

describe('pickQuestions', () => {
  it('fait passer les questions jamais vues en premier', () => {
    const pool = ALL_QUESTIONS.filter(q => q.category === Category.GRADE_JAUNE)
    const recent = pool.slice(0, 5).map(q => q.id)
    const picked = pickQuestions(pool, 10, recent).map(q => q.id)
    expect(picked.filter(id => recent.includes(id))).toEqual([])
  })

  it('complète avec les questions vues il y a le plus longtemps', () => {
    const pool = ALL_QUESTIONS.filter(q => q.category === Category.GRADE_JAUNE)
    const recent = pool.map(q => q.id)
    const picked = pickQuestions(pool, 10, recent).map(q => q.id)
    expect(picked.sort()).toEqual(recent.slice(0, 10).sort())
  })

  it('ne pose pas deux fois le même énoncé', () => {
    const twins = ALL_QUESTIONS.filter(q => q.id === 'rd06' || q.id === 'bj12')
    expect(twins).toHaveLength(2)
    expect(pickQuestions(twins, 2)).toHaveLength(1)
  })
})

describe('getFormats', () => {
  it('ne propose que des formats réellement jouables', () => {
    expect(getFormats(40)).toEqual([5, 10, 20])
    expect(getFormats(15)).toEqual([5, 10, 15])
    expect(getFormats(10)).toEqual([5, 10])
    expect(getFormats(3)).toEqual([3])
    expect(getFormats(0)).toEqual([])
  })
})

describe('buildSession', () => {
  it.each([5, 10, 20])('quiz mélangé de %i questions', count => {
    expect(buildSession({ count })).toHaveLength(count)
  })
  it('par thème : seulement les catégories du thème', () => {
    const session = buildSession({ count: 20, themeId: 'histoire' })
    expect(session).toHaveLength(20)
    expect(session.every(q => [Category.HISTOIRE, Category.HISTOIRE_FRANCE].includes(q.category))).toBe(true)
  })
  it('par partie de thème : garde le quiz « Judo en France »', () => {
    const session = buildSession({ count: 20, themeId: 'histoire', category: Category.HISTOIRE_FRANCE })
    expect(session).toHaveLength(20)
    expect(session.every(q => q.category === Category.HISTOIRE_FRANCE)).toBe(true)
  })
  it('champions : questions prises dans les deux histoires', () => {
    expect(getPool({ themeId: 'champions' })).toHaveLength(15)
  })
  it('par ceinture : seulement la ceinture', () => {
    const session = buildSession({ count: 10, category: Category.GRADE_VERTE })
    expect(session).toHaveLength(10)
    expect(session.every(q => q.category === Category.GRADE_VERTE)).toBe(true)
  })
  it.each(Object.values(Level))('par niveau %s', level => {
    const session = buildSession({ count: 10, level })
    expect(session).toHaveLength(10)
    expect(session.every(q => q.level === level)).toBe(true)
  })
})

describe('describeConfig', () => {
  it('nomme la partie jouée', () => {
    expect(describeConfig({ count: 10 })).toBe('Tous les thèmes')
    expect(describeConfig({ count: 10, themeId: 'arbitrage', level: Level.DEBUTANT })).toBe('Arbitrage, niveau débutant')
  })
})
