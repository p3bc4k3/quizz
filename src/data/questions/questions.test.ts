import { describe, expect, it } from 'vitest'
import { BELT_CATEGORIES, Category, Level, THEME_CATEGORIES } from '../../types/quiz'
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

  it('remplit chaque thème et chaque ceinture avec au moins 10 questions', () => {
    const playable = [...THEME_CATEGORIES, ...BELT_CATEGORIES].filter(c => c !== Category.GRADES_CLUB)
    for (const category of playable) {
      expect(ALL_QUESTIONS.filter(q => q.category === category).length, category).toBeGreaterThanOrEqual(10)
    }
  })
})
