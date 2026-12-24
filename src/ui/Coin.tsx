import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { badgeTier } from '../lib/badgeTier'
import { getMotion } from '../lib/motion'

const IMAGES = import.meta.glob<string>('../assets/badges/*.webp', { eager: true, import: 'default' })
/** Visuel d'un badge, ou revers d'un métal, modélisé dans scripts/figurines/badges.js. */
export const badgeImage = (id: string): string | undefined => IMAGES[`../assets/badges/${id}.webp`]

/** Facettes de la tranche ; même nombre que `--facet` dans src/index.css. */
const FACETS = Array.from({ length: 32 }, (_, i) => i)
const TURNS = 5

/** `spin` va sur l'élément qui réagit au survol ou au toucher, `turning` et `onRest` sur sa pièce. */
export function useSpin() {
  const [turning, setTurning] = useState(false)
  return { turning, spin: () => setTurning(true), onRest: () => setTurning(false) }
}

/**
 * Badge en forme de pièce. La tranche et le revers n'existent que pendant la rotation.
 * Le joueur déclenche ce mouvement : seul son choix « Réduites » le remplace par une inclinaison, pas le réglage de l'appareil.
 */
export function Coin({ id, turning, onRest }: { id: string; turning: boolean; onRest: () => void }) {
  const coin = useRef<HTMLSpanElement>(null)
  const tier = badgeTier(id)
  const back = badgeImage(`revers-${tier}`)

  useLayoutEffect(() => {
    if (back) new Image().src = back
  }, [back])

  useLayoutEffect(() => {
    const el = coin.current
    if (!turning) return
    if (!el?.animate) return onRest()
    const turn = (degrees: number) => ({ transform: `translateZ(calc(var(--thick) / -2)) rotateY(${degrees}deg)` })
    const animation = getMotion() === 'reduced'
      ? el.animate([turn(0), turn(30), turn(0)], { duration: 700, easing: 'ease-in-out' })
      : el.animate([turn(0), turn(360 * TURNS)], { duration: 2600, easing: 'cubic-bezier(.2, .55, .3, 1)' })
    animation.onfinish = onRest
    return () => animation.cancel()
  }, [turning])

  return (
    <span className={turning ? `coin ${tier} turning` : 'coin'}>
      <span ref={coin}>
        {turning && FACETS.map(i => <i key={i} style={`--i:${i}`} />)}
        {turning && <img key="back" className="back" alt="" src={back} width={224} height={224} />}
        <img key="front" alt="" src={badgeImage(id)} width={224} height={224} />
      </span>
    </span>
  )
}
