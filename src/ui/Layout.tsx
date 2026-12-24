import type { ComponentChildren } from 'preact'
import { Link, useNavigation } from '../lib/router'
import { Icon } from './Icon'
import type { IconName } from './Icon'

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Jouer', icon: 'play' },
  { to: '/themes', label: 'Thèmes', icon: 'grid' },
  { to: '/revision', label: 'Réviser', icon: 'book' },
  { to: '/plus', label: 'Plus', icon: 'more' },
]

/** Place la pastille colorée d'une rangée de choix ; voir .pill-nav dans src/index.css. */
export const pill = (count: number, index: number) => `--count:${count};--index:${index}`

/** Écran affiché au-dessus de la barre d'onglets. */
export const TabScreen = ({ children }: { children: ComponentChildren }) => <main className="screen screen-tabs fade-in">{children}</main>

/** Barre d'onglets, hors des écrans pour que sa pastille glisse de l'un à l'autre. */
export function Tabs() {
  const { path } = useNavigation()
  const index = TABS.findIndex(tab => tab.to === path)
  if (index < 0) return null
  return (
    <nav className="tabs pill-nav" aria-label="Navigation principale" style={pill(TABS.length, index)}>
      {TABS.map((tab, i) => (
        <Link key={tab.to} to={tab.to} className={i === index ? 'tab active' : 'tab'} aria-current={i === index ? 'page' : undefined}>
          <Icon name={tab.icon} size={21} />
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

interface HeadingProps {
  title: string
  sub?: string
  back?: string
}

export function Heading({ title, sub, back }: HeadingProps) {
  return (
    <header className="heading">
      {back && (
        <Link to={back} className="icon-btn" aria-label="Retour">
          <Icon name="back" />
        </Link>
      )}
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </header>
  )
}
