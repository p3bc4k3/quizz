import { useState } from 'preact/hooks'
import { Link, Redirect, useNavigation } from '../lib/router'
import { getTheme, MAIN_LOOK } from '../data/themes'
import { readProgress } from '../lib/progress'
import type { Gain } from '../lib/progress'
import { share } from '../lib/share'
import { describeConfig } from '../lib/session'
import type { QuizSession } from '../types/quiz'
import type { BeltColor } from '../ui/Belt'
import { CountUp } from '../ui/CountUp'
import { Figure } from '../ui/Figure'
import { GainCard } from '../ui/Progress'
import { Petals } from '../ui/Petals'
import { Icon } from '../ui/Icon'

export const MESSAGES: { min: number; belt: BeltColor; title: string; body: string }[] = [
  { min: 90, belt: 'black', title: 'Excellent, vrai esprit judoka !', body: 'Le tatami n’a plus de secrets pour toi !' },
  { min: 70, belt: 'orange', title: 'Très bon niveau !', body: 'Encore quelques révisions et tu seras imbattable.' },
  { min: 40, belt: 'yellow', title: 'Bon travail !', body: 'Tu progresses. Les fiches de révision t’aideront à aller plus loin.' },
  { min: 0, belt: 'white', title: 'Continue, tu progresses !', body: 'Chaque champion a commencé par la ceinture blanche.' },
]

function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function ResultPage() {
  const { session, gain } = (useNavigation().state ?? {}) as { session?: QuizSession; gain?: Gain }
  const [review] = useState(() => readProgress().review.length)
  const [notice, setNotice] = useState('')
  if (!session) return <Redirect to="/" />

  const { config, questions, answers } = session
  const total = questions.length
  const score = answers.filter(a => a.isCorrect).length
  const pct = Math.round((score / total) * 100)
  // Une partie « À revoir » se rejoue tant qu'il reste des questions ratées.
  const again = config.review ? { ...config, ...(review > 0 ? { count: Math.min(review, 10) } : { review: false, count: 10 }) } : config
  const message = MESSAGES.find(m => pct >= m.min)!
  // Le personnage du thème joué ; sinon le samouraï, dont la ceinture suit le score.
  const look = getTheme(config.themeId)?.look ?? { ...MAIN_LOOK, belt: message.belt }
  const subject = describeConfig(config)
  const duration = formatDuration(session.finishedAt - session.startedAt)

  async function handleShare() {
    const text = `🥋 Quiz Culture Judo : ${subject}\nJ'ai obtenu ${score}/${total} (${pct}%) en ${duration}\nTeste tes connaissances sur la culture judo !`
    setNotice(await share(text))
  }

  return (
    <main className="screen fade-in">
      {pct >= 40 && <Petals count={22} burst />}
      <div className="result-head">
        <Figure look={look} mood="joy" live medal={pct === 100} />
        <h1>{message.title}</h1>
        <p>{message.body}</p>
      </div>

      <section className="card">
        <dl className="stats">
          <div><dt>Score</dt><dd><CountUp to={score} suffix={`/${total}`} /></dd></div>
          <div><dt>Réussite</dt><dd><CountUp to={pct} suffix="%" /></dd></div>
          <div><dt>Temps</dt><dd>{duration}</dd></div>
        </dl>
      </section>

      {gain && <GainCard gain={gain} />}

      <div className="stack">
        <Link className="btn btn-primary" to="/quiz" state={{ config: again }}>
          <Icon name="redo" size={20} />
          {config.review ? (review > 0 ? 'Continuer à revoir' : 'Jouer une partie') : 'Rejouer'}
        </Link>
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={handleShare}>
            <Icon name="share" size={20} />
            Partager
          </button>
          <Link className="btn btn-secondary" to="/">
            <Icon name="home" size={20} />
            Accueil
          </Link>
        </div>
        <p className="note centered" role="status">{notice}</p>
      </div>

      <section className="card">
        <h2>Tes réponses</h2>
        <p className="note">{subject}</p>
        <ul className="review">
          {questions.map((q, i) => {
            const ok = answers[i]?.isCorrect
            return (
              <li key={q.id}>
                <span className={ok ? 'is-ok' : 'is-ko'}><Icon name={ok ? 'check' : 'x'} size={20} /></span>
                <div>
                  <span className="sr-only">{ok ? 'Juste :' : 'À revoir :'} </span>
                  {q.text}
                  <strong>{ok ? '' : 'À retenir : '}<b>{q.options[q.correctIndex]}</b></strong>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
