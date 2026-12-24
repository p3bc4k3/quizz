import { useState } from 'preact/hooks'
import { Link } from '../lib/router'
import { BELT_LOOK, BELT_THEME_COLOR, THEMES } from '../data/themes'
import { isClubUnlocked } from '../lib/clubAccess'
import { readProgress, themeProgress } from '../lib/progress'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading, TabScreen } from '../ui/Layout'
import { Bar } from '../ui/Progress'

export function ThemesPage() {
  const unlocked = isClubUnlocked()
  const [progress] = useState(readProgress)
  return (
    <TabScreen>
      <Heading title="Thèmes" sub="Choisis ce que tu veux travailler." />
      <div className="theme-grid">
        {THEMES.map(theme => {
          const { done, total } = themeProgress(theme, progress)
          return (
          <Link key={theme.id} className="tile theme-card" style={{ backgroundColor: theme.color }} to={`/partie?theme=${theme.id}`}>
            <Figure look={theme.look} size={138} />
            <span>
              {theme.label}
              <small>{done > 0 ? `${done} sur ${total} réussie${done > 1 ? 's' : ''}` : `${total} questions`}</small>
              {done > 0 && <Bar value={done / total} />}
            </span>
          </Link>
          )
        })}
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
