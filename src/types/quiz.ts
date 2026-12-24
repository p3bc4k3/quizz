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
  content: string
  category: Category
  emoji: string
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
