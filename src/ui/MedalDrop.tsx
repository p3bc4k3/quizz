import type { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'
import { isReduced } from '../lib/motion'

/** Durée de la descente ; `.with-medal` attend autant avant de lever les bras, dans src/index.css. */
const DURATION = 1700
/** Part de la durée où le ruban descend grand ouvert ; ensuite, il se resserre autour du cou. */
const FALL = 0.62

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * Forme du ruban au temps `t` (0 à 1), dans le repère des images de figurines (440 × 500).
 * Il passe derrière et devant la tête : d'où deux tracés, l'un sous la figurine, l'autre dessus.
 */
export function ribbonAt(t: number) {
  const fall = easeOut(Math.min(t / FALL, 1))
  const tighten = Math.max(0, (t - FALL) / (1 - FALL))
  const close = easeOut(tighten)
  const bounce = Math.sin(tighten * Math.PI * 3) * (1 - tighten) * 12
  const cx = mix(220, 212, close)
  const cy = mix(-320, 292, fall)
  const rx = mix(228, 42, close)
  const ry = mix(44, 8, close)
  const x = mix(220, 197, close)
  const y = cy + mix(76, 52, close) + bounce
  const [left, right] = [cx - rx, cx + rx]
  const slack = mix(0.62, 0.05, close)
  return {
    back: `M${left} ${cy}C${left} ${cy - ry * 1.3} ${right} ${cy - ry * 1.3} ${right} ${cy}`,
    front: `M${left} ${cy}C${left + 6} ${mix(cy, y, 0.6)} ${x - rx * slack} ${y} ${x} ${y}C${x + rx * slack} ${y} ${right - 6} ${mix(cy, y, 0.6)} ${right} ${cy}`,
    medal: `translate(${x} ${y + 26}) rotate(${Math.sin(t * 14) * 14 * (1 - t)})`,
    /** Une fois sous le menton, le ruban passe derrière la tête. */
    aboveHead: tighten === 0,
  }
}

/** Médaille qui descend du ciel et se pose autour du cou de la figurine (`children`). */
export function MedalDrop({ image, children }: { image: string; children: ComponentChildren }) {
  const back = useRef<SVGGElement>(null)
  const front = useRef<SVGGElement>(null)
  const disc = useRef<SVGImageElement>(null)
  const over = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    function draw(t: number) {
      const ribbon = ribbonAt(t)
      for (const path of back.current!.children) path.setAttribute('d', ribbon.back)
      for (const path of front.current!.children) path.setAttribute('d', ribbon.front)
      disc.current!.setAttribute('transform', ribbon.medal)
      over.current!.style.zIndex = ribbon.aboveHead ? '3' : '1'
    }
    if (isReduced()) {
      draw(1)
      return
    }
    draw(0)
    let start: number | undefined
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now
      const t = Math.min((now - start) / DURATION, 1)
      draw(t)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <svg className="cell ribbon" viewBox="0 0 440 500"><g ref={back}><path /><path /></g></svg>
      {children}
      <svg ref={over} className="cell ribbon" viewBox="0 0 440 500">
        <g ref={front}><path /><path /></g>
        <image ref={disc} href={image} x="-38" y="-38" width="76" height="76" />
      </svg>
    </>
  )
}
