import type { BeltColor } from './Belt'

/** Personnages originaux de ShareJudo, modélisés dans scripts/figurines. */
export type FigureName =
  | 'samourai' | 'judoka' | 'sensei' | 'calligraphe' | 'arbitre' | 'ronin' | 'moine' | 'champion'
export type Mood = 'calm' | 'happy' | 'sad'

export interface FigureLook {
  figure: FigureName
  belt: BeltColor
}

const IMAGES = import.meta.glob<string>('../assets/figurines/*.webp', { eager: true, import: 'default' })

export function figureUrl({ figure, belt }: FigureLook, mood: Mood = 'calm'): string | undefined {
  return IMAGES[`../assets/figurines/${figure}-${belt}-${mood}.webp`]
}

/** Charge les expressions à l'avance, pour que la réaction s'affiche sans attendre. */
export function preloadMoods(look: FigureLook): void {
  for (const mood of ['happy', 'sad'] as const) new Image().src = figureUrl(look, mood) ?? ''
}

interface Props {
  look: FigureLook
  mood?: Mood
  /** Hauteur en pixels. */
  size?: number
  /** La figurine respire et réagit à la réponse. À réserver à une figurine par écran. */
  live?: boolean
}

/** Figurine de la charte, purement décorative. */
export function Figure({ look, mood = 'calm', size, live }: Props) {
  return (
    <img
      className={`figure ${live ? `live ${mood}` : ''}`}
      alt="" src={figureUrl(look, mood)} width={440} height={500} style={size ? { height: `${size}px` } : undefined}
    />
  )
}
