import type { BeltColor } from './Belt'

/** Personnages originaux de ShareJudo, modélisés en 3D dans scripts/figurines. */
export type FigureName =
  | 'samourai' | 'judoka' | 'sensei' | 'calligraphe' | 'arbitre' | 'ronin' | 'moine' | 'champion'
export type Mood = 'calm' | 'happy' | 'sad'

export interface FigureLook {
  figure: FigureName
  belt: BeltColor
}

const IMAGES = import.meta.glob<string>('../assets/figurines/*.webp', { eager: true, import: 'default' })

const image = (name: string) => IMAGES[`../assets/figurines/${name}.webp`]

/** Calques du personnage, du fond vers l'avant. Tous ont la même taille ; src/index.css les anime. */
export function figureLayers({ figure, belt }: FigureLook, mood: Mood = 'calm') {
  const arm = mood === 'happy' ? 'raised' : 'front'
  const body = { layer: 'body', src: image(`${figure}-${belt}-body`) }
  const back = { layer: 'back', src: image(`${figure}-back`) }
  const head = { layer: 'head', src: image(`${figure}-${mood}`) }
  return [back, body, ...(arm === 'raised' ? [head] : []), { layer: arm, src: image(`${figure}-${arm}`) }, ...(arm === 'front' ? [head] : [])]
}

/** Charge les expressions à l'avance, pour que la réaction s'affiche sans attendre. */
export function preloadMoods(look: FigureLook): void {
  for (const mood of ['happy', 'sad'] as const) {
    for (const { src } of figureLayers(look, mood)) new Image().src = src ?? ''
  }
}

interface Props {
  look: FigureLook
  mood?: Mood
  /** Hauteur en pixels. */
  size?: number
  /** Le personnage salue, respire, cligne des yeux et réagit. À réserver à un personnage par écran. */
  live?: boolean
}

/** Personnage de la charte, purement décoratif. */
export function Figure({ look, mood = 'calm', size, live }: Props) {
  return (
    <span className={`figure ${mood} ${live ? 'live' : ''}`} style={size ? { height: `${size}px` } : undefined} aria-hidden="true">
      {figureLayers(look, mood).map(({ layer, src }) => (
        <img key={layer} className={layer} alt="" src={src} width={360} height={560} />
      ))}
      {live && mood === 'calm' && <img className="blink" alt="" src={image(`${look.figure}-blink`)} width={360} height={560} />}
    </span>
  )
}

/** Le visage seul, dans une pastille ronde. */
export function Portrait(props: Omit<Props, 'size'>) {
  return <span className="portrait"><Figure {...props} /></span>
}
