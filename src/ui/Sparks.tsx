/** Éclats qui jaillissent d'une bonne réponse, purement décoratifs. */
export function Sparks() {
  return (
    <span className="sparks" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => <i key={i} style={`--angle:${i * 30}deg;--reach:${i % 2 ? 46 : 70}px`} />)}
    </span>
  )
}
