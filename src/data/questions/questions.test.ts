import { describe, expect, it } from 'vitest'
import { Category, Level } from '../../types/quiz'
import { BELTS, THEMES, isInTheme } from '../themes'
import { ALL_QUESTIONS } from '.'

describe('contenu des questions', () => {
  it('a des identifiants uniques', () => {
    const ids = ALL_QUESTIONS.map(q => q.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })

  it.each(ALL_QUESTIONS.map(q => [q.id, q] as const))('%s est complète', (_id, q) => {
    expect(q.text.trim()).not.toBe('')
    expect(q.explanation.trim()).not.toBe('')
    expect(q.options).toHaveLength(4)
    expect(q.options.every(o => o.trim() !== '')).toBe(true)
    expect(new Set(q.options.map(o => o.trim().toLowerCase())).size).toBe(4)
    expect([0, 1, 2, 3]).toContain(q.correctIndex)
    expect(Object.values(Category)).toContain(q.category)
    expect(Object.values(Level)).toContain(q.level)
  })

  it('remplit chaque catégorie avec au moins 10 questions', () => {
    for (const category of Object.values(Category)) {
      expect(ALL_QUESTIONS.filter(q => q.category === category).length, category).toBeGreaterThanOrEqual(10)
    }
  })

  it('rend chaque question jouable depuis un thème ou une ceinture', () => {
    const orphans = ALL_QUESTIONS.filter(
      q => !THEMES.some(t => isInTheme(q, t)) && !BELTS.some(b => b.category === q.category),
    )
    expect(orphans.map(q => q.id)).toEqual([])
  })

  it('ne cite que des questions existantes dans les thèmes', () => {
    const ids = ALL_QUESTIONS.map(q => q.id)
    expect(THEMES.flatMap(t => t.extraIds ?? []).filter(id => !ids.includes(id))).toEqual([])
  })
})
