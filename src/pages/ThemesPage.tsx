import { Link } from 'react-router-dom'
import { BELT_LOOK, BELT_THEME_COLOR, THEMES } from '../data/themes'
import { isClubUnlocked } from '../lib/clubAccess'
import { getPool } from '../lib/session'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading, TabScreen } from '../ui/Layout'

export function ThemesPage() {
  const unlocked = isClubUnlocked()
  return (
    <TabScreen>
      <Heading title="Thèmes" sub="Choisis ce que tu veux travailler." />
      <div className="theme-grid">
        {THEMES.map(theme => (
          <Link key={theme.id} className="tile theme-card" style={{ backgroundColor: theme.color }} to={`/partie?theme=${theme.id}`}>
            <Figure look={theme.look} size={138} />
            <span>
              {theme.label}
              <small>{getPool({ themeId: theme.id }).length} questions</small>
            </span>
          </Link>
        ))}
        <Link className="tile theme-card" style={{ backgroundColor: BELT_THEME_COLOR }} to="/grades">
          <Figure look={BELT_LOOK} size={138} />
          <Icon name={unlocked ? 'open' : 'lock'} size={20} />
          <span>
            Programme des grades
            <small>{unlocked ? 'Débloqué' : 'Code du club'}</small>
          </span>
        </Link>
      </div>
    </TabScreen>
  )
}
