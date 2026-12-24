import type { ComponentChildren } from 'preact'
import type { BeltColor } from './Belt'
import { MedalDrop } from './MedalDrop'

/** Personnages originaux de ShareJudo, modélisés dans scripts/figurines. */
export type FigureName =
  | 'samourai' | 'judoka' | 'sensei' | 'calligraphe' | 'arbitre' | 'ronin' | 'moine' | 'champion'
/** `sad` grimace, `joy` lève les bras au ciel. */
export type Mood = 'calm' | 'happy' | 'sad' | 'joy'

export interface FigureLook {
  figure: FigureName
  belt: BeltColor
}

const IMAGES = import.meta.glob<string>('../assets/figurines/*.webp', { eager: true, import: 'default' })
const image = (name: string): string | undefined => IMAGES[`../assets/figurines/${name}.webp`]

/** Images d'une figurine : entière (`calm`), corps seul (`body`) et planche des pièces mobiles (`sheet`). */
export const figureImages = ({ figure, belt }: FigureLook) => ({
  calm: image(`${figure}-${belt}-calm`),
  body: image(`${figure}-${belt}-body`),
  sheet: image(figure),
})

/** Cases de la planche, trois par ligne : même ordre que dans scripts/figurines/scene.js. */
const CELLS = ['head', 'calm', 'blink', 'happy', 'sad', 'left', 'right', 'left-up', 'right-up'] as const

function Cell({ name }: { name: (typeof CELLS)[number] }) {
  const i = CELLS.indexOf(name)
  return <i className={`cell cell-${name}`} style={{ backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%` }} />
}

interface Props {
  look: FigureLook
  mood?: Mood
  /** Hauteur en pixels. */
  size?: number
  /** Figurine articulée, qui bouge et réagit. À réserver à une ou deux figurines par écran. */
  live?: boolean
  /** Une médaille descend du ciel autour de son cou, avant qu'elle lève les bras. */
  medal?: boolean
  className?: string
}

/** Figurine de la charte, purement décorative. */
export function Figure({ look, mood = 'calm', size, live, medal, className = '' }: Props) {
  const { calm, body, sheet } = figureImages(look)
  const height = size ? { height: `${size}px` } : undefined
  if (!live) return <img className={`figure ${className}`} alt="" src={calm} width={440} height={500} style={height} />

  const parts: ComponentChildren = (
    <>
      <img className="cell" alt="" src={body} />
      <Cell name="left" />
      <Cell name="right" />
      <span className="cell head">
        <Cell name="head" />
        {(['calm', 'blink', 'happy', 'sad'] as const).map(face => <Cell key={face} name={face} />)}
      </span>
      {mood === 'joy' && <><Cell name="left-up" /><Cell name="right-up" /></>}
    </>
  )
  return (
    <span className={`figure live ${mood} ${medal ? 'with-medal' : ''} ${className}`} style={height} aria-hidden="true">
      <span className="rig" style={`--sheet:url("${sheet}")`}>
        {medal ? <MedalDrop image={image('medal')!}>{parts}</MedalDrop> : parts}
      </span>
    </span>
  )
}
