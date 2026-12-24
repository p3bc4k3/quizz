import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ALL_QUESTIONS } from '../data/questions'
import { THEMES } from '../data/themes'
import { Level } from '../types/quiz'
import { BADGES, answerPoints, currentStreak, EMPTY, LEVELS, levelOf, readProgress, recordAnswer, recordGame, recordGuess, resetProgress, themeProgress } from './progress'

const question = (level: Level) => ALL_QUESTIONS.find(q => q.level === level)!
const easy = question(Level.DEBUTANT)
const on = (day: number) => vi.setSystemTime(new Date(2026, 0, day, 18))

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  on(1)
})
afterEach(() => vi.useRealTimers())

it('compte 10, 15 ou 20 points, et 5 de plus dès la troisième bonne réponse de suite', () => {
  expect(Object.values(Level).map(l => answerPoints(l, 1))).toEqual([10, 15, 20])
  expect([1, 2, 3, 4].map(run => answerPoints(Level.DEBUTANT, run))).toEqual([10, 10, 15, 15])
})

it('garde une question ratée à revoir jusqu’à ce qu’elle soit réussie', () => {
  recordAnswer(easy, 0)
  recordAnswer(easy, 0)
  expect(readProgress()).toMatchObject({ points: 0, review: [easy.id], mastered: [], fixed: 0 })
  recordAnswer(easy, 1)
  recordAnswer(easy, 2)
  expect(readProgress()).toMatchObject({ points: 20, review: [], mastered: [easy.id], fixed: 1, bestRun: 2 })
})

it('ajoute 10 points par partie et annonce les nouveaux badges une seule fois', () => {
  const before = readProgress()
  for (let run = 1; run <= 5; run++) recordAnswer(easy, run)
  const gain = recordGame(before, 5, 5)
  expect(gain).toMatchObject({ from: 0, to: 10 + 10 + 15 * 3 + 10, streak: 1 })
  expect(gain.badges).toEqual(['partie-1', 'suite-5', 'parfait-1'])
  expect(recordGame(readProgress(), 5, 5).badges).toEqual([])
})

it('compte les jours d’affilée ; un jour manqué garde points, badges et record', () => {
  const play = () => recordGame(readProgress(), 5, 0)
  play()
  play()
  on(2)
  play()
  on(3)
  expect(play().badges).toEqual(['jours-3'])
  on(4)
  expect(currentStreak(readProgress())).toBe(3) // pas encore joué aujourd'hui
  on(5)
  expect(currentStreak(readProgress())).toBe(0)
  play()
  expect(readProgress()).toMatchObject({ streak: 1, bestStreak: 3, points: 50 })
})

it('compte la technique devinée comme un jour joué', () => {
  expect(recordGuess(true)).toMatchObject({ to: 20, streak: 1, badges: ['devine-1'] })
  expect(recordGuess(false).to).toBe(30)
})

it('passe les niveaux aux seuils prévus', () => {
  expect(LEVELS.map(l => l.from)).toEqual([0, 150, 400, 800, 1500, 2500, 4000])
  expect(levelOf(149)).toMatchObject({ label: 'Niveau blanc', left: 1 })
  expect(levelOf(275)).toMatchObject({ label: 'Niveau jaune', left: 125, ratio: 0.5 })
  expect(levelOf(9999)).toMatchObject({ label: 'Niveau noir', ratio: 1, next: undefined })
})

it('chaque badge a un nom à lui et peut être obtenu', () => {
  expect(new Set(BADGES.map(b => b.id)).size).toBe(BADGES.length)
  const all = { ...EMPTY, games: 100, perfect: 10, bestRun: 20, guesses: 30, bestStreak: 30, fixed: 10, mastered: ALL_QUESTIONS.map(q => q.id) }
  expect(BADGES.filter(b => b.value(all) < b.target)).toEqual([])
  for (const theme of THEMES) expect(themeProgress(theme, all).done).toBe(themeProgress(theme, all).total)
})

it.each(['', 'abc', 'null', '[]', '{"points":"12","review":3,"games":-1,"mastered":[1,"h01"]}'])('résiste à un enregistrement abîmé : %s', text => {
  localStorage.setItem('progress', text)
  expect(readProgress()).toMatchObject({ points: 0, games: 0, review: [] })
})

it('efface tout', () => {
  recordGuess(true)
  resetProgress()
  expect(readProgress()).toEqual(EMPTY)
})
