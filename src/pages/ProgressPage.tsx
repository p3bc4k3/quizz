import { useState } from 'preact/hooks'
import { Link } from '../lib/router'
import { THEMES } from '../data/themes'
import { BADGES, currentStreak, earnedBadges, levelOf, readProgress, themeProgress } from '../lib/progress'
import { plural } from '../lib/text'
import { Figure } from '../ui/Figure'
import { Heading, TabScreen } from '../ui/Layout'
import { BadgeTile, Bar, nextLevelText } from '../ui/Progress'

export function ProgressPage() {
  const [progress] = useState(readProgress)
  const [all, setAll] = useState(false)
  const { points } = progress
  const level = levelOf(points)
  const earned = new Set(earnedBadges(progress).map(b => b.id))
  // Les badges obtenus d'abord, puis les plus proches du but.
  const badges = BADGES.map(badge => ({ badge, value: badge.value(progress) }))
    .sort((a, b) => Math.min(b.value / b.badge.target, 1) - Math.min(a.value / a.badge.target, 1))

  return (
    <TabScreen>
      <Heading title="Progrès" sub="Tout ce que tu as gagné en jouant." />

      <section className="card level">
        <Figure look={{ figure: 'judoka', belt: level.belt }} size={132} live />
        <div>
          <h2>{level.label}</h2>
          <p className="level-points">{plural(points, 'point')}</p>
          <Bar value={level.ratio} />
          <p className="note">{nextLevelText(points)}</p>
        </div>
      </section>

      <section className="card">
        <dl className="stats">
          <div><dt>Jours d’affilée</dt><dd>{currentStreak(progress)}</dd></div>
          <div><dt>Parties</dt><dd>{progress.games}</dd></div>
          <div><dt>Bonnes réponses</dt><dd>{progress.correct}</dd></div>
        </dl>
      </section>

      <section className="stack">
        <h2>Badges <span className="muted">{earned.size} sur {BADGES.length}</span></h2>
        <ul className="badges">
          {badges.slice(0, all ? undefined : 9).map(({ badge, value }) => <BadgeTile key={badge.id} badge={badge} value={value} />)}
        </ul>
        {!all && <button type="button" className="btn btn-secondary" onClick={() => setAll(true)}>Voir les {BADGES.length} badges</button>}
      </section>

      <section className="stack">
        <h2>Questions réussies par thème</h2>
        <div className="card theme-list">
          {THEMES.map(theme => {
            const { done, total } = themeProgress(theme, progress)
            return (
              <Link key={theme.id} to={`/partie?theme=${theme.id}`}>
                <span>{theme.label}<small>{done} sur {total}</small></span>
                <Bar value={done / total} />
              </Link>
            )
          })}
        </div>
      </section>

      <p className="note">
        Les niveaux sont ceux du jeu : ils ne valent pas un grade de judo. Ta progression reste sur cet appareil.
      </p>
    </TabScreen>
  )
}
