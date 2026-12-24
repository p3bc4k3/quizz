import { BADGES, levelOf } from '../lib/progress'
import type { Badge, Gain } from '../lib/progress'
import { plural } from '../lib/text'
import { Belt } from './Belt'
import { Coin, useSpin } from './Coin'
import { CountUp } from './CountUp'
import { Icon } from './Icon'

/** Barre de progression, de 0 à 1. `from` : valeur de départ de l'animation. */
export function Bar({ value, from = 0 }: { value: number; from?: number }) {
  return <span className="bar" aria-hidden="true"><i style={`--from:${from};--to:${value}`} /></span>
}

export const nextLevelText = (points: number) => {
  const { left, next } = levelOf(points)
  return next ? `Encore ${plural(left, 'point')} avant le ${next.label.toLowerCase()}` : 'Plus haut niveau atteint'
}

export function BadgeTile({ badge, value }: { badge: Badge; value: number }) {
  const earned = value >= badge.target
  const { spin, ...coin } = useSpin()
  return (
    <li className={earned ? 'badge earned' : 'badge'} onPointerEnter={spin}>
      <Coin id={badge.id} {...coin} />
      <b>{badge.label}</b>
      <small>{badge.goal}</small>
      {earned ? <small className="is-ok">Obtenu</small> : <small>{value} sur {badge.target}</small>}
    </li>
  )
}

function NewBadge({ badge }: { badge: Badge }) {
  const { spin, ...coin } = useSpin()
  return (
    <p className="new-badge" onPointerEnter={spin}>
      <Coin id={badge.id} {...coin} />
      <span>Nouveau badge : <b>{badge.label}</b><small>{badge.goal}</small></span>
    </p>
  )
}

/** Points gagnés, niveau, jours d'affilée et nouveaux badges, en fin de partie. */
export function GainCard({ gain }: { gain: Gain }) {
  const before = levelOf(gain.from)
  const after = levelOf(gain.to)
  const levelUp = after.index > before.index
  return (
    <section className="card gain">
      <div className="gain-top">
        <Belt left={after.belt} />
        <p>
          <b>{levelUp ? `${after.label} atteint !` : after.label}</b>
          <small>{nextLevelText(gain.to)}</small>
        </p>
        <span className="gain-points">+<CountUp to={gain.to - gain.from} /><small>points</small></span>
      </div>
      <Bar value={after.ratio} from={levelUp ? 0 : before.ratio} />
      {gain.streak > 1 && <p className="gain-line"><Icon name="flame" size={20} />{gain.streak} jours d’affilée</p>}
      {BADGES.filter(b => gain.badges.includes(b.id)).map(b => <NewBadge key={b.id} badge={b} />)}
    </section>
  )
}
