import { ALL_QUESTIONS } from '../data/questions'
import { BELT_CATEGORIES, QuizMode } from '../types/quiz'
import type { AnswerIndex, Question, QuizConfig } from '../types/quiz'
import { shuffle } from './random'

const SESSION_SIZE = 10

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

export function getPool(config: QuizConfig): Question[] {
  if (config.mode === QuizMode.BY_THEME && config.category) {
    return ALL_QUESTIONS.filter(q => q.category === config.category)
  }
  if (config.mode === QuizMode.BY_LEVEL && config.level) {
    return ALL_QUESTIONS.filter(q => q.level === config.level)
  }
  return ALL_QUESTIONS
}

export function buildSession(config: QuizConfig, recentIds: readonly string[] = []): Question[] {
  const pool = getPool(config)
  // Un thème se joue en entier ; une ceinture, un niveau ou le quiz rapide en 10 questions.
  const wholeTheme =
    config.mode === QuizMode.BY_THEME &&
    config.category !== undefined &&
    !BELT_CATEGORIES.includes(config.category)
  return pickQuestions(pool, wholeTheme ? pool.length : SESSION_SIZE, recentIds).map(shuffleOptions)
}
