import type { TargetedPointerEvent } from 'preact'
import { isReduced } from '../lib/motion'
import { BADGES, levelOf } from '../lib/progress'
import type { Badge, Gain } from '../lib/progress'
import { plural } from '../lib/text'
import { Belt } from './Belt'
import { CountUp } from './CountUp'
import { Icon } from './Icon'

const BADGE_IMAGES = import.meta.glob<string>('../assets/badges/*.webp', { eager: true, import: 'default' })
/** Visuel d'un badge, modélisé dans scripts/figurines/badges.js. */
export const badgeImage = (id: string): string | undefined => BADGE_IMAGES[`../assets/badges/${id}.webp`]

const turned = (degrees: number) => ({ transform: `perspective(420px) rotateY(${degrees}deg)` })

/** Fait tourner le badge comme une pièce, au survol ou au toucher. Animations réduites : il s'incline seulement. */
function spin(e: TargetedPointerEvent<HTMLElement>) {
  const image = e.currentTarget.querySelector('img')
  if (!image?.animate || image.getAnimations().some(a => a.playState === 'running')) return
  if (isReduced()) image.animate([turned(0), turned(30), turned(0)], { duration: 700, easing: 'ease-in-out' })
  else image.animate([turned(0), turned(360)], { duration: 900, easing: 'cubic-bezier(.3, .1, .2, 1)' })
}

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
  return (
    <li className={earned ? 'badge earned' : 'badge'} onPointerEnter={spin}>
      <img alt="" src={badgeImage(badge.id)} width={224} height={224} />
      <b>{badge.label}</b>
      <small>{badge.goal}</small>
      {earned ? <small className="is-ok">Obtenu</small> : <small>{value} sur {badge.target}</small>}
    </li>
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
      {BADGES.filter(b => gain.badges.includes(b.id)).map(b => (
        <p key={b.id} className="new-badge" onPointerEnter={spin}>
          <img alt="" src={badgeImage(b.id)} width={224} height={224} />
          <span>Nouveau badge : <b>{b.label}</b><small>{b.goal}</small></span>
        </p>
      ))}
    </section>
  )
}
