import type { BeltColor } from '../ui/Belt'
export enum Category {
  HISTOIRE              = 'HISTOIRE',
  HISTOIRE_FRANCE       = 'HISTOIRE_FRANCE',
  CODE_MORAL            = 'CODE_MORAL',
  REGLES_DOJO           = 'REGLES_DOJO',
  GRADES_CEINTURES      = 'GRADES_CEINTURES',
  GRADE_BLANCHE_JAUNE   = 'GRADE_BLANCHE_JAUNE',
  GRADE_JAUNE           = 'GRADE_JAUNE',
  GRADE_JAUNE_ORANGE    = 'GRADE_JAUNE_ORANGE',
  GRADE_ORANGE          = 'GRADE_ORANGE',
  GRADE_ORANGE_VERTE    = 'GRADE_ORANGE_VERTE',
  GRADE_VERTE           = 'GRADE_VERTE',
  GRADE_BLEUE           = 'GRADE_BLEUE',
  GRADE_MARRON          = 'GRADE_MARRON',
  VOCABULAIRE_JAPONAIS  = 'VOCABULAIRE_JAPONAIS',
  ARBITRAGE_VIE         = 'ARBITRAGE_VIE',
}

export enum Level {
  DEBUTANT      = 'DEBUTANT',
  INTERMEDIAIRE = 'INTERMEDIAIRE',
  CONFIRME      = 'CONFIRME',
}

export type AnswerIndex = 0 | 1 | 2 | 3

export interface Question {
  id: string
  text: string
  options: [string, string, string, string]
  correctIndex: AnswerIndex
  explanation: string
  category: Category
  level: Level
}

export interface RevisionCard {
  id: string
  title: string
  category: Category
  /** Illustration de la couverture ; sinon le personnage du thème. */
  cover?: string
  slides: Slide[]
}

/** Une carte d'une fiche de révision : une idée, une illustration, et un contenu court. */
export interface Slide {
  title: string
  sub?: string
  /** Illustration de src/assets/fiches ; sinon le personnage du thème, animé. */
  art?: string
  /** Écriture japonaise du titre. */
  kanji?: string
  text?: string[]
  /** Points à retenir ; `forbidden` : ce qui est interdit ; `ordered` : étapes dans l'ordre. */
  points?: string[]
  forbidden?: boolean
  ordered?: boolean
  /** Cartes à retourner : mot, sens, écriture japonaise. */
  words?: [word: string, meaning: string, kanji?: string][]
  dates?: [year: string, event: string][]
  numbers?: [value: string, label: string][]
  belts?: { left: BeltColor; right?: BeltColor; label: string; sub?: string }[]
  /** Images légendées : illustration, geste, sens. */
  pictures?: [art: string, label: string, meaning: string][]
}

/** Réglage d'une partie. Sans thème ni catégorie : toutes les questions. */
export interface QuizConfig {
  count: number
  themeId?: string
  /** Partie d'un thème, ou ceinture du programme des grades. */
  category?: Category
  level?: Level
  /** Seulement les questions ratées, à revoir. */
  review?: boolean
}

export interface AnswerRecord {
  questionId: string
  selectedIndex: AnswerIndex
  isCorrect: boolean
}

export interface QuizSession {
  config: QuizConfig
  questions: Question[]
  answers: AnswerRecord[]
  startedAt: number
  finishedAt: number
}

export const CATEGORY_LABELS: Record<Category, string> = {
  [Category.HISTOIRE]:             'Histoire du judo',
  [Category.HISTOIRE_FRANCE]:      'Judo en France',
  [Category.CODE_MORAL]:           'Code moral',
  [Category.REGLES_DOJO]:          'Règles du dojo',
  [Category.GRADES_CEINTURES]:     'Grades et ceintures',
  [Category.GRADE_BLANCHE_JAUNE]:  'Ceinture blanche-jaune',
  [Category.GRADE_JAUNE]:          'Ceinture jaune',
  [Category.GRADE_JAUNE_ORANGE]:   'Ceinture jaune-orange',
  [Category.GRADE_ORANGE]:         'Ceinture orange',
  [Category.GRADE_ORANGE_VERTE]:   'Ceinture orange-verte',
  [Category.GRADE_VERTE]:          'Ceinture verte',
  [Category.GRADE_BLEUE]:          'Ceinture bleue',
  [Category.GRADE_MARRON]:         'Ceinture marron',
  [Category.VOCABULAIRE_JAPONAIS]: 'Vocabulaire japonais',
  [Category.ARBITRAGE_VIE]:        'Arbitrage & vie du club',
}

export const LEVEL_LABELS: Record<Level, string> = {
  [Level.DEBUTANT]:      'Débutant',
  [Level.INTERMEDIAIRE]: 'Intermédiaire',
  [Level.CONFIRME]:      'Confirmé',
}
