export const BELT_COLORS = {
  white: '#F6F5F2',
  yellow: '#FFD23F',
  orange: '#FF8A1F',
  green: '#2FA36B',
  blue: '#3B7BF0',
  brown: '#8A5230',
  black: '#17161B',
  red: '#D5281E',
} as const
export type BeltColor = keyof typeof BELT_COLORS

export function Belt({ left, right = left }: { left: BeltColor; right?: BeltColor }) {
  const a = BELT_COLORS[left]
  const b = BELT_COLORS[right]
  // Rouge et blanche des hauts gradés : en damier, et non moitié-moitié.
  const checker = left === 'red' && right === 'white'
  return (
    <svg className="belt" aria-hidden="true" width="64" height="32" viewBox="0 0 64 32" stroke="#8A8894">
      <path d="M2 8h30v9H2z" fill={a} />
      <path d="M32 8h30v9H32z" fill={b} />
      {checker && <path d="M12 8h10v9H12zM42 8h10v9H42z" fill={b} />}
      {checker && <path d="M32 8h10v9H32zM52 8h10v9H52z" fill={a} />}
      <path d="M28 15l-9 14 7 2 8-14z" fill={a} />
      <path d="M36 15l9 14-7 2-8-14z" fill={b} />
      <rect x="25" y="6" width="14" height="13" rx="3.5" fill={a} />
    </svg>
  )
}
