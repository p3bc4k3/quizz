import { Category } from '../types/quiz'
import type { Question } from '../types/quiz'
import type { BeltColor } from '../ui/Belt'
import type { FigureLook } from '../ui/Figure'

export interface Theme {
  id: string
  label: string
  sub: string
  /** Catégories de questions couvertes par le thème. */
  categories: Category[]
  /** Questions rangées ailleurs mais jouables aussi dans ce thème. */
  extraIds?: string[]
  /** Couleur traditionnelle japonaise du thème, assez foncée pour un texte blanc. */
  color: string
  look: FigureLook
}

export const THEMES: Theme[] = [
  {
    id: 'culture',
    label: 'Culture et dojo',
    sub: 'La vie et les règles du dojo',
    categories: [Category.REGLES_DOJO],
    color: '#B93A2B',
    look: { figure: 'judoka', belt: 'white' },
  },
  {
    id: 'histoire',
    label: 'Histoire',
    sub: 'Du Kodokan au judo français',
    categories: [Category.HISTOIRE, Category.HISTOIRE_FRANCE],
    color: '#8A4B1F',
    look: { figure: 'sensei', belt: 'black' },
  },
  {
    id: 'japonais',
    label: 'Techniques et japonais',
    sub: 'Les mots du tatami',
    categories: [Category.VOCABULAIRE_JAPONAIS],
    color: '#6B3FA0',
    look: { figure: 'calligraphe', belt: 'yellow' },
  },
  {
    id: 'arbitrage',
    label: 'Arbitrage',
    sub: 'Règles, gestes et vie du club',
    categories: [Category.ARBITRAGE_VIE],
    color: '#27548A',
    look: { figure: 'arbitre', belt: 'white' },
  },
  {
    id: 'grades',
    label: 'Grades et ceintures',
    sub: 'Kyu, dan et couleurs',
    categories: [Category.GRADES_CEINTURES],
    color: '#4E6B2E',
    look: { figure: 'ronin', belt: 'orange' },
  },
  {
    id: 'code-moral',
    label: 'Code moral',
    sub: 'Les huit valeurs du judo',
    categories: [Category.CODE_MORAL],
    color: '#A63A5E',
    look: { figure: 'moine', belt: 'blue' },
  },
  {
    id: 'champions',
    label: 'Champions',
    sub: 'Médailles et grandes compétitions',
    categories: [],
    extraIds: [
      'h03', 'h07', 'h08', 'h09', 'h14', 'h15',
      'hf03', 'hf06', 'hf07', 'hf11', 'hf12', 'hf13', 'hf16', 'hf19', 'hf20',
    ],
    color: '#85600F',
    look: { figure: 'champion', belt: 'black' },
  },
]

export const MAIN_LOOK: FigureLook = { figure: 'samourai', belt: 'black' }
export const BELT_LOOK: FigureLook = { figure: 'judoka', belt: 'black' }
export const BELT_THEME_COLOR = '#3A3A48'

export const BELTS: { category: Category; left: BeltColor; right?: BeltColor }[] = [
  { category: Category.GRADE_BLANCHE_JAUNE, left: 'white', right: 'yellow' },
  { category: Category.GRADE_JAUNE, left: 'yellow' },
  { category: Category.GRADE_JAUNE_ORANGE, left: 'yellow', right: 'orange' },
  { category: Category.GRADE_ORANGE, left: 'orange' },
  { category: Category.GRADE_ORANGE_VERTE, left: 'orange', right: 'green' },
  { category: Category.GRADE_VERTE, left: 'green' },
  { category: Category.GRADE_BLEUE, left: 'blue' },
  { category: Category.GRADE_MARRON, left: 'brown' },
]

export function getTheme(id: string | null | undefined): Theme | undefined {
  return THEMES.find(t => t.id === id)
}

export function themeOfCategory(category: Category): Theme | undefined {
  return THEMES.find(t => t.categories.includes(category))
}

export function isInTheme(question: Question, theme: Theme): boolean {
  return theme.categories.includes(question.category) || (theme.extraIds?.includes(question.id) ?? false)
}
