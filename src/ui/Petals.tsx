/** Pétales de cerisier, purement décoratifs. `burst` les fait tomber une seule fois, pour fêter un résultat. */
export function Petals({ count, burst }: { count: number; burst?: boolean }) {
  return (
    <div className={burst ? 'petals burst' : 'petals'} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // Positions et rythmes répartis sans hasard : même rendu à chaque affichage
        <i key={i} style={`--x:${(i * 37 + 8) % 100}%;--delay:${((i * 0.73) % 1).toFixed(2)};--size:${9 + ((i * 5) % 8)}px;--drift:${((i * 29) % 90) - 45}px`} />
      ))}
    </div>
  )
}
