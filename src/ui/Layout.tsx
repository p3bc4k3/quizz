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

/** Écran avec barre d'onglets. */
export function TabScreen({ children }: { children: ComponentChildren }) {
  const { path } = useNavigation()
  return (
    <>
      <main className="screen screen-tabs fade-in">{children}</main>
      <nav className="tabs" aria-label="Navigation principale">
        {TABS.map(tab => (
          <Link key={tab.to} to={tab.to} className={path === tab.to ? 'tab active' : 'tab'} aria-current={path === tab.to ? 'page' : undefined}>
            <Icon name={tab.icon} size={21} />
            {tab.label}
          </Link>
        ))}
      </nav>
    </>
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
