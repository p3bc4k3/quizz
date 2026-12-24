import { THEMES } from '../data/themes'
import type { Theme } from '../data/themes'
import { Level } from '../types/quiz'
import type { Question } from '../types/quiz'
import type { BeltColor } from '../ui/Belt'
import type { IconName } from '../ui/Icon'
import { dayNumber } from './guess'
import { getPool } from './session'
import { readStorage, writeStorage } from './storage'

// Progression du joueur, enregistrée sur l'appareil. Rien n'est envoyé.
const KEY = 'progress'

export interface Progress {
  points: number
  /** Parties terminées, et parties sans faute d'au moins cinq questions. */
  games: number
  perfect: number
  /** Bonnes réponses, et plus longue suite dans une même partie. */
  correct: number
  bestRun: number
  /** Techniques trouvées dans « Devine la technique ». */
  guesses: number
  /** Dernier jour joué, jours d'affilée et record. */
  lastDay: number
  streak: number
  bestStreak: number
  /** Questions ratées puis réussies. */
  fixed: number
  /** Questions réussies au moins une fois. */
  mastered: string[]
  /** Questions ratées, à revoir, de la plus ancienne à la plus récente. */
  review: string[]
}

export const EMPTY: Progress = {
  points: 0, games: 0, perfect: 0, correct: 0, bestRun: 0, guesses: 0,
  lastDay: 0, streak: 0, bestStreak: 0, fixed: 0, mastered: [], review: [],
}

export function readProgress(): Progress {
  let saved: Record<string, unknown> = {}
  try {
    const value: unknown = JSON.parse(readStorage(KEY) || '{}')
    if (value && typeof value === 'object') saved = value as Record<string, unknown>
  } catch {
    // contenu illisible : on repart de zéro
  }
  const clean = (key: keyof Progress) => {
    const value = saved[key]
    if (Array.isArray(EMPTY[key])) return Array.isArray(value) ? value.filter(id => typeof id === 'string') : []
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  }
  return Object.fromEntries((Object.keys(EMPTY) as (keyof Progress)[]).map(key => [key, clean(key)])) as unknown as Progress
}

function save(changes: Partial<Progress>): Progress {
  const next = { ...readProgress(), ...changes }
  writeStorage(KEY, JSON.stringify(next))
  return next
}

export const resetProgress = () => writeStorage(KEY, '')

// ── Points ────────────────────────────────────
const LEVEL_POINTS: Record<Level, number> = { [Level.DEBUTANT]: 10, [Level.INTERMEDIAIRE]: 15, [Level.CONFIRME]: 20 }
const RUN_BONUS = 5
const GAME_POINTS = 10
export const GUESS_POINTS = { daily: 20, free: 10 }

/** Points d'une bonne réponse. `run` : bonnes réponses d'affilée, celle-ci comprise. */
export const answerPoints = (level: Level, run: number) => LEVEL_POINTS[level] + (run >= 3 ? RUN_BONUS : 0)

/** Enregistre une réponse. `run` vaut 0 quand elle est fausse. */
export function recordAnswer({ id, level }: Question, run: number): Progress {
  const p = readProgress()
  const review = p.review.filter(other => other !== id)
  if (run === 0) return save({ review: [...review, id] })
  return save({
    points: p.points + answerPoints(level, run),
    correct: p.correct + 1,
    bestRun: Math.max(p.bestRun, run),
    mastered: p.mastered.includes(id) ? p.mastered : [...p.mastered, id],
    fixed: p.fixed + p.review.length - review.length,
    review,
  })
}

/** Un jour manqué remet la suite à un, sans toucher aux points, aux badges ni au record. */
function playedToday(p: Progress, today: number): Partial<Progress> {
  if (p.lastDay === today) return {}
  const streak = p.lastDay === today - 1 ? p.streak + 1 : 1
  return { lastDay: today, streak, bestStreak: Math.max(p.bestStreak, streak) }
}

/** Jours d'affilée encore en cours : la suite tient jusqu'à la fin du lendemain. */
export const currentStreak = (p: Progress, today = dayNumber()) => (today - p.lastDay <= 1 ? p.streak : 0)

/** Ce qu'une partie a rapporté, à montrer au joueur. */
export interface Gain {
  from: number
  to: number
  streak: number
  badges: string[]
}

function gain(before: Progress, after: Progress): Gain {
  const had = new Set(earnedBadges(before).map(b => b.id))
  return {
    from: before.points,
    to: after.points,
    streak: currentStreak(after),
    badges: earnedBadges(after).filter(b => !had.has(b.id)).map(b => b.id),
  }
}

/** Fin d'une partie. `before` : progression au début de la partie. */
export function recordGame(before: Progress, total: number, correct: number): Gain {
  const p = readProgress()
  return gain(before, save({
    points: p.points + GAME_POINTS,
    games: p.games + 1,
    perfect: p.perfect + (total >= 5 && correct === total ? 1 : 0),
    ...playedToday(p, dayNumber()),
  }))
}

export function recordGuess(daily: boolean): Gain {
  const p = readProgress()
  return gain(p, save({
    points: p.points + (daily ? GUESS_POINTS.daily : GUESS_POINTS.free),
    guesses: p.guesses + 1,
    ...playedToday(p, dayNumber()),
  }))
}

// ── Niveaux ───────────────────────────────────
/** Niveaux de jeu, aux couleurs des ceintures. Ils ne valent pas un grade. */
export const LEVELS: { from: number; label: string; belt: BeltColor }[] = [
  { from: 0, label: 'Niveau blanc', belt: 'white' },
  { from: 150, label: 'Niveau jaune', belt: 'yellow' },
  { from: 400, label: 'Niveau orange', belt: 'orange' },
  { from: 800, label: 'Niveau vert', belt: 'green' },
  { from: 1500, label: 'Niveau bleu', belt: 'blue' },
  { from: 2500, label: 'Niveau marron', belt: 'brown' },
  { from: 4000, label: 'Niveau noir', belt: 'black' },
]

export function levelOf(points: number) {
  const index = LEVELS.filter(l => points >= l.from).length - 1
  const level = LEVELS[index]!
  const next = LEVELS[index + 1]
  return {
    ...level,
    index,
    next,
    left: next ? next.from - points : 0,
    ratio: next ? (points - level.from) / (next.from - level.from) : 1,
  }
}

// ── Thèmes et badges ──────────────────────────
const THEME_GOAL = 0.8

export function themeProgress(theme: Theme, p: Progress) {
  const pool = getPool({ themeId: theme.id })
  const known = new Set(p.mastered)
  return { done: pool.filter(q => known.has(q.id)).length, total: pool.length }
}

export interface Badge {
  id: string
  icon: IconName
  label: string
  /** Ce qu'il faut faire pour l'obtenir. */
  goal: string
  target: number
  value: (p: Progress) => number
}

export const BADGES: Badge[] = [
  { id: 'partie-1', icon: 'play', label: 'Premier salut', goal: 'Terminer une partie', target: 1, value: p => p.games },
  { id: 'partie-25', icon: 'play', label: 'Habitué du tatami', goal: 'Terminer 25 parties', target: 25, value: p => p.games },
  { id: 'partie-100', icon: 'play', label: 'Pilier du dojo', goal: 'Terminer 100 parties', target: 100, value: p => p.games },
  { id: 'jours-3', icon: 'flame', label: 'Trois jours', goal: 'Jouer 3 jours d’affilée', target: 3, value: p => p.bestStreak },
  { id: 'jours-7', icon: 'flame', label: 'Une semaine', goal: 'Jouer 7 jours d’affilée', target: 7, value: p => p.bestStreak },
  { id: 'jours-30', icon: 'flame', label: 'Un mois', goal: 'Jouer 30 jours d’affilée', target: 30, value: p => p.bestStreak },
  { id: 'suite-5', icon: 'bolt', label: 'Bel enchaînement', goal: '5 bonnes réponses de suite', target: 5, value: p => p.bestRun },
  { id: 'suite-10', icon: 'bolt', label: 'Sans hésiter', goal: '10 bonnes réponses de suite', target: 10, value: p => p.bestRun },
  { id: 'suite-20', icon: 'bolt', label: 'Imbattable', goal: '20 bonnes réponses de suite', target: 20, value: p => p.bestRun },
  { id: 'parfait-1', icon: 'star', label: 'Ippon', goal: 'Une partie sans faute', target: 1, value: p => p.perfect },
  { id: 'parfait-10', icon: 'star', label: 'Dix ippons', goal: '10 parties sans faute', target: 10, value: p => p.perfect },
  { id: 'revoir-10', icon: 'redo', label: 'Persévérant', goal: 'Réussir 10 questions ratées', target: 10, value: p => p.fixed },
  { id: 'devine-1', icon: 'eye', label: 'Bon œil', goal: 'Deviner une technique', target: 1, value: p => p.guesses },
  { id: 'devine-10', icon: 'eye', label: 'Œil du sensei', goal: 'Deviner 10 techniques', target: 10, value: p => p.guesses },
  { id: 'devine-30', icon: 'eye', label: 'Mémoire du Kodokan', goal: 'Deviner 30 techniques', target: 30, value: p => p.guesses },
  ...THEMES.map((theme): Badge => {
    const target = Math.ceil(getPool({ themeId: theme.id }).length * THEME_GOAL)
    return {
      id: `theme-${theme.id}`, icon: 'trophy', label: theme.label, goal: `Réussir ${target} questions du thème`, target,
      value: p => themeProgress(theme, p).done,
    }
  }),
]

export const earnedBadges = (p: Progress) => BADGES.filter(b => b.value(p) >= b.target)
