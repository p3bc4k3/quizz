import { useState } from 'preact/hooks'
import { Link } from '../lib/router'
import { MAIN_LOOK } from '../data/themes'
import { currentStreak, levelOf, readProgress } from '../lib/progress'
import { plural } from '../lib/text'
import { Level, LEVEL_LABELS } from '../types/quiz'
import type { QuizConfig } from '../types/quiz'
import { Belt } from '../ui/Belt'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading, TabScreen } from '../ui/Layout'
import { Petals } from '../ui/Petals'
import { Bar } from '../ui/Progress'
import { ReviewTile } from '../ui/ReviewTile'
import { Scene } from '../ui/Scene'

const FORMATS = [
  { count: 5, label: 'Rapide' },
  { count: 10, label: 'Classique' },
  { count: 20, label: 'Expert' },
]

const play = (config: QuizConfig) => ({ config })

export function HomePage() {
  const [progress] = useState(readProgress)
  const level = levelOf(progress.points)
  const streak = currentStreak(progress)
  return (
    <TabScreen>
      <Heading title="Salut, judoka !" sub="On monte sur le tatami ?" />

      <Link className="tile level-strip" to="/progres">
        <Belt left={level.belt} />
        <span>
          <b>{level.label}</b>
          <small>{plural(progress.points, 'point')}</small>
          <Bar value={level.ratio} />
        </span>
        <span className={streak > 0 ? 'streak lit' : 'streak'}>
          <Icon name="flame" size={20} />
          {streak}
          <span className="sr-only"> {streak > 1 ? 'jours' : 'jour'} d’affilée</span>
        </span>
      </Link>

      <section className="hero">
        <Scene>
          <Petals count={7} />
          <Figure look={MAIN_LOOK} live />
        </Scene>
        <div>
          <h2>Quiz mélangé</h2>
          <p>10 questions sur tous les thèmes</p>
        </div>
        <Link className="btn btn-primary" to="/quiz" state={play({ count: 10 })}>
          <Icon name="play" size={20} />
          Jouer maintenant
        </Link>
      </section>

      <section className="stack">
        <h2>Lancer une partie</h2>
        <div className="row">
          {FORMATS.map(f => (
            <Link key={f.count} className="tile tile-number" to="/quiz" state={play({ count: f.count })}>
              <b>{f.count}</b>
              <span>{f.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <ReviewTile count={progress.review.length} />

      <section className="stack">
        <h2>Devine la technique</h2>
        <div className="row">
          <Link className="tile theme-card guess-card" style={{ backgroundColor: '#4E6B2E' }} to="/devine?mode=indices">
            <Figure look={{ figure: 'ronin', belt: 'orange' }} />
            <span>Par indices<small>Compare et déduis</small></span>
          </Link>
          <Link className="tile theme-card guess-card" style={{ backgroundColor: '#6B3FA0' }} to="/devine?mode=description">
            <Figure look={{ figure: 'calligraphe', belt: 'yellow' }} />
            <span>Par description<small>Lis et retrouve</small></span>
          </Link>
        </div>
      </section>

      <section className="stack">
        <h2>Jouer à ton niveau</h2>
        <div className="row">
          {Object.values(Level).map(level => (
            <Link
              key={level}
              className="tile tile-center"
              style={{ padding: '12px 2px', fontSize: '13.5px' }}
              to="/quiz"
              state={play({ count: 10, level })}
            >
              {LEVEL_LABELS[level]}
            </Link>
          ))}
        </div>
      </section>
    </TabScreen>
  )
}
