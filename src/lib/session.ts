import { ALL_QUESTIONS } from '../data/questions'
import { getTheme, isInTheme } from '../data/themes'
import { CATEGORY_LABELS, LEVEL_LABELS } from '../types/quiz'
import type { AnswerIndex, Question, QuizConfig } from '../types/quiz'
import { shuffle } from './random'

/** Formats proposés : rapide, classique, expert. */
export const FORMATS = [5, 10, 20] as const

function sameText(a: Question, b: Question): boolean {
  return a.text.trim().toLowerCase() === b.text.trim().toLowerCase()
}

/**
 * Tire `count` questions au hasard. Les questions absentes de `recentIds` passent
 * d'abord, puis les plus anciennes. Un même énoncé n'apparaît qu'une fois.
 */
export function pickQuestions(
  pool: readonly Question[],
  count: number,
  recentIds: readonly string[] = [],
): Question[] {
  const unique = shuffle(pool).filter((q, i, all) => all.findIndex(o => sameText(o, q)) === i)
  const lastSeen = (q: Question) => recentIds.lastIndexOf(q.id) // -1 si jamais vue
  const selected = unique.sort((a, b) => lastSeen(a) - lastSeen(b)).slice(0, count)
  return shuffle(selected)
}

/** Mélange les réponses et déplace l'index de la bonne réponse en conséquence. */
export function shuffleOptions(question: Question): Question {
  const order = shuffle([0, 1, 2, 3] as const)
  return {
    ...question,
    options: order.map(i => question.options[i]) as Question['options'],
    correctIndex: order.indexOf(question.correctIndex) as AnswerIndex,
  }
}

export function getPool({ themeId, category, level }: Omit<QuizConfig, 'count'>): Question[] {
  const theme = getTheme(themeId)
  return ALL_QUESTIONS.filter(
    q =>
      (!theme || isInTheme(q, theme)) &&
      (!category || q.category === category) &&
      (!level || q.level === level),
  )
}

/** Nombres de questions jouables : les formats possibles, ou tout ce qui est disponible. */
export function getFormats(available: number): number[] {
  const formats: number[] = FORMATS.filter(n => n <= available)
  if (available > 0 && available < 20 && !formats.includes(available)) formats.push(available)
  return formats
}

/** `reviewIds` : les questions ratées, pour une partie « À revoir ». */
export function buildSession(config: QuizConfig, recentIds: readonly string[] = [], reviewIds: readonly string[] = []): Question[] {
  const pool = getPool(config).filter(q => !config.review || reviewIds.includes(q.id))
  return pickQuestions(pool, config.count, recentIds).map(shuffleOptions)
}

export function describeConfig({ themeId, category, level, review }: QuizConfig): string {
  if (review) return 'Questions à revoir'
  const subject = category ? CATEGORY_LABELS[category] : getTheme(themeId)?.label
  const parts = [subject, level && `niveau ${LEVEL_LABELS[level].toLowerCase()}`].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : 'Tous les thèmes'
}
