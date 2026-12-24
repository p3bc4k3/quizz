import { useState } from 'preact/hooks'
import type { TargetedEvent } from 'preact'
import { Link } from '../lib/router'
import { BELTS } from '../data/themes'
import { isClubUnlocked, unlockClub } from '../lib/clubAccess'
import { getPool } from '../lib/session'
import { CATEGORY_LABELS } from '../types/quiz'
import { Belt } from '../ui/Belt'
import { Icon } from '../ui/Icon'
import { Heading } from '../ui/Layout'

export function GradesPage() {
  const [unlocked, setUnlocked] = useState(isClubUnlocked)
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)

  function handleSubmit(e: TargetedEvent<HTMLFormElement>) {
    e.preventDefault()
    if (unlockClub(code)) {
      setUnlocked(true)
    } else {
      setError(true)
      setCode('')
    }
  }

  return (
    <main className="screen fade-in">
      <Heading title="Programme des grades" sub="Révise la ceinture que tu prépares." back="/themes" />
      {unlocked ? (
        <div className="stack">
          {BELTS.map(belt => (
            <Link key={belt.category} className="tile" to={`/partie?ceinture=${belt.category}`}>
              <Belt left={belt.left} right={belt.right} />
              <span>
                {CATEGORY_LABELS[belt.category]}
                <small>{getPool({ category: belt.category }).length} questions</small>
              </span>
              <Icon name="right" size={20} />
            </Link>
          ))}
        </div>
      ) : (
        <form className="card stack" onSubmit={handleSubmit}>
          <h2>Réservé aux judokas de ton club</h2>
          <p className="note" id="code-help">Demande le code d’accès à ton professeur. Tu ne le saisiras qu’une fois.</p>
          <label className="stack">
            <span style={{ fontWeight: 700 }}>Code d’accès</span>
            <input
              className="field"
              type="password"
              autoComplete="off"
              value={code}
              aria-invalid={error}
              aria-describedby={error ? 'code-error' : 'code-help'}
              onInput={e => { setCode(e.currentTarget.value); setError(false) }}
            />
          </label>
          {error && <p className="error" id="code-error" role="alert">Code incorrect. Demande-le à ton professeur.</p>}
          <button type="submit" className="btn btn-primary">Valider</button>
        </form>
      )}
    </main>
  )
}
