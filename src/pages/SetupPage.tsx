import { useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { Link, Redirect, useSearchParams } from '../lib/router'
import { BELTS, BELT_LOOK, BELT_THEME_COLOR, getTheme } from '../data/themes'
import { isClubUnlocked } from '../lib/clubAccess'
import { getFormats, getPool } from '../lib/session'
import { CATEGORY_LABELS, Level, LEVEL_LABELS } from '../types/quiz'
import type { Category } from '../types/quiz'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading } from '../ui/Layout'

const FORMAT_LABELS: Record<number, string> = { 5: 'Rapide', 10: 'Classique', 20: 'Expert' }
const SHORT_LEVELS: Record<Level, string> = { ...LEVEL_LABELS, [Level.INTERMEDIAIRE]: 'Interm.' }

function Choices({ legend, children }: { legend: string; children: ComponentChildren }) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div>{children}</div>
    </fieldset>
  )
}

/** Réglage d'une partie : /partie?theme=histoire ou /partie?ceinture=GRADE_VERTE */
export function SetupPage() {
  const params = useSearchParams()
  const theme = getTheme(params.get('theme'))
  const belt = BELTS.find(b => b.category === params.get('ceinture'))
  const [part, setPart] = useState<Category>()
  const [level, setLevel] = useState<Level>()
  const [wanted, setWanted] = useState(10)

  if (!theme && !belt) return <Redirect to="/themes" />
  if (belt && !isClubUnlocked()) return <Redirect to="/grades" />

  const scope = belt ? { category: belt.category } : { themeId: theme?.id, category: part }
  const formats = getFormats(getPool({ ...scope, level }).length)
  // Le format choisi, sinon le plus grand possible dans ce réglage.
  const count = formats.includes(wanted) ? wanted : Math.max(...formats)
  const parts = theme && theme.categories.length > 1 ? theme.categories : []

  return (
    <main className="screen fade-in">
      <Heading
        title={belt ? CATEGORY_LABELS[belt.category] : theme!.label}
        sub={belt ? 'Programme des grades' : theme!.sub}
        back={belt ? '/grades' : '/themes'}
      />
      <div className="setup-art" style={{ backgroundColor: belt ? BELT_THEME_COLOR : theme!.color }}>
        <Figure look={belt ? { ...BELT_LOOK, belt: belt.right ?? belt.left } : theme!.look} live />
      </div>
      <section className="sheet">
        {parts.length > 0 && (
          <Choices legend="Quelle partie ?">
            <button type="button" className="choice" aria-pressed={!part} onClick={() => setPart(undefined)}>
              Tout
            </button>
            {parts.map(c => (
              <button key={c} type="button" className="choice" aria-pressed={part === c} onClick={() => setPart(c)}>
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </Choices>
        )}
        {!belt && (
          <Choices legend="Quel niveau ?">
            <button type="button" className="choice" aria-pressed={!level} onClick={() => setLevel(undefined)}>
              Tous
            </button>
            {Object.values(Level).map(l => (
              <button
                key={l}
                type="button"
                className="choice"
                aria-label={LEVEL_LABELS[l]}
                aria-pressed={level === l}
                disabled={getPool({ ...scope, level: l }).length === 0}
                onClick={() => setLevel(l)}
              >
                {SHORT_LEVELS[l]}
              </button>
            ))}
          </Choices>
        )}
        <Choices legend="Combien de questions ?">
          {formats.map(n => (
            <button key={n} type="button" className="choice" aria-pressed={count === n} onClick={() => setWanted(n)}>
              <b>{n}</b>
              {FORMAT_LABELS[n] ?? 'Toutes'}
            </button>
          ))}
        </Choices>
        <Link className="btn btn-primary" to="/quiz" state={{ config: { ...scope, level, count } }}>
          <Icon name="play" size={20} />
          C’est parti
        </Link>
      </section>
    </main>
  )
}
