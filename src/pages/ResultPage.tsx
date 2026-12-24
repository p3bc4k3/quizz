import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { MAIN_LOOK } from '../data/themes'
import { describeConfig } from '../lib/session'
import type { QuizSession } from '../types/quiz'
import type { BeltColor } from '../ui/Belt'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'

export const MESSAGES: { min: number; belt: BeltColor; title: string; body: string }[] = [
  { min: 90, belt: 'black', title: 'Excellent, vrai esprit judoka !', body: 'Le tatami n’a plus de secrets pour toi !' },
  { min: 70, belt: 'orange', title: 'Très bon niveau !', body: 'Encore quelques révisions et tu seras imbattable.' },
  { min: 40, belt: 'yellow', title: 'Bon travail !', body: 'Tu progresses. Les fiches de révision t’aideront à aller plus loin.' },
  { min: 0, belt: 'white', title: 'Continue, tu progresses !', body: 'Chaque champion a commencé par la ceinture blanche.' },
]

export const moodOf = (pct: number) => (pct >= 40 ? 'happy' : 'calm')

function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function ResultPage() {
  const session = (useLocation().state as { session?: QuizSession } | null)?.session
  const [notice, setNotice] = useState('')
  if (!session) return <Navigate to="/" replace />

  const { config, questions, answers } = session
  const total = questions.length
  const score = answers.filter(a => a.isCorrect).length
  const pct = Math.round((score / total) * 100)
  const message = MESSAGES.find(m => pct >= m.min)!
  const subject = describeConfig(config)
  const duration = formatDuration(session.finishedAt - session.startedAt)

  async function share() {
    const text = `🥋 Quiz Culture Judo : ${subject}\nJ'ai obtenu ${score}/${total} (${pct}%) en ${duration}\nTeste tes connaissances sur la culture judo !`
    const url = window.location.origin
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Quiz Culture Judo', text, url })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setNotice('Score copié : colle-le où tu veux.')
    } catch {
      setNotice('Le partage n’est pas disponible sur cet appareil.')
    }
  }

  return (
    <main className="screen fade-in">
      <div className="result-head">
        <Figure look={{ ...MAIN_LOOK, belt: message.belt }} mood={moodOf(pct)} size={214} />
        <h1>{message.title}</h1>
        <p>{message.body}</p>
      </div>

      <section className="card">
        <dl className="stats">
          <div><dt>Score</dt><dd>{score}/{total}</dd></div>
          <div><dt>Réussite</dt><dd>{pct}%</dd></div>
          <div><dt>Temps</dt><dd>{duration}</dd></div>
        </dl>
      </section>

      <div className="stack">
        <Link className="btn btn-primary" to="/quiz" state={{ config }}>
          <Icon name="redo" size={20} />
          Rejouer
        </Link>
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={share}>
            <Icon name="share" size={20} />
            Partager
          </button>
          <Link className="btn btn-secondary" to="/">
            <Icon name="home" size={20} />
            Accueil
          </Link>
        </div>
        <p className="note" role="status" style={{ textAlign: 'center' }}>{notice}</p>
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
