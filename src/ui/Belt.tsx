const IMAGES = import.meta.glob<string>('../assets/ceintures/*.webp', { eager: true, import: 'default' })

export type BeltColor = 'white' | 'yellow' | 'orange' | 'green' | 'blue' | 'brown' | 'black' | 'red'

/** Image d'une ceinture unie, de deux couleurs, ou rouge et blanche en damier. Modélisée dans scripts/figurines/fiches.py. */
export const beltImage = (left: BeltColor, right = left): string | undefined =>
  IMAGES[`../assets/ceintures/ceinture-${left === right ? left : `${left}-${right}`}.webp`]

export const Belt = ({ left, right }: { left: BeltColor; right?: BeltColor }) => <img className="belt" alt="" src={beltImage(left, right)} width={192} height={112} />
