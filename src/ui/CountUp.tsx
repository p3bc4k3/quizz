import { useEffect, useState } from 'preact/hooks'
import { isReduced } from '../lib/motion'

/** Nombre qui défile de zéro à sa valeur. La valeur finale est lue d'emblée par les lecteurs d'écran. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [value, setValue] = useState(() => (isReduced() ? to : 0))
  useEffect(() => {
    if (isReduced()) return
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(Math.max((now - start) / 900, 0), 1)
      setValue(Math.round(to * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [to])
  return (
    <>
      <span aria-hidden="true">{value}{suffix}</span>
      <span className="sr-only">{to}{suffix}</span>
    </>
  )
}
