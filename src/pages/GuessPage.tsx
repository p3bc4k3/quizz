import { useEffect, useRef, useState } from 'preact/hooks'
import { FAMILIES, TECHNIQUES, techniqueName, WORDS } from '../data/techniques'
import type { Technique } from '../data/techniques'
import {
  compare, dailyTechnique, hintsFor, loadDaily, randomTechnique, saveDaily, searchTechniques, sharedWords, shareText,
} from '../lib/guess'
import type { Clue, GuessMode, Progress } from '../lib/guess'
import { Link, useSearchParams } from '../lib/router'
import { share } from '../lib/share'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading } from '../ui/Layout'

const MODES: { id: GuessMode; label: string }[] = [
  { id: 'indices', label: 'Indices' },
  { id: 'description', label: 'Description' },
]
const ARROWS = { up: 'up', down: 'fall' } as const
const MATCH_LABELS = { good: 'juste', near: 'proche', bad: 'faux' }

/** /devine?mode=indices ou /devine?mode=description */
export function GuessPage() {
  const mode: GuessMode = useSearchParams().get('mode') === 'description' ? 'description' : 'indices'
  // Technique libre en cours ; sans elle, on joue la technique du jour.
  const [free, setFree] = useState<{ mode: GuessMode; target: Technique }>()
  const target = free?.mode === mode ? free.target : undefined

  return (
    <main className="screen fade-in">
      <Heading title="Devine la technique" sub={target ? 'Partie libre' : 'La technique du jour'} back="/" />
      <nav className="switch" aria-label="Mode de jeu">
        {MODES.map(m => (
          <Link key={m.id} to={`/devine?mode=${m.id}`} className="switch-item" aria-current={mode === m.id ? 'page' : undefined}>
            {m.label}
          </Link>
        ))}
      </nav>
      <Round
        key={`${mode}-${target?.id ?? 'jour'}`}
        mode={mode}
        target={target ?? dailyTechnique(mode)}
        daily={!target}
        onNext={current => setFree({ mode, target: randomTechnique(current) })}
      />
    </main>
  )
}

interface RoundProps {
  mode: GuessMode
  target: Technique
  daily: boolean
  onNext: (currentId: string) => void
}

function Round({ mode, target, daily, onNext }: RoundProps) {
  const [progress, setProgress] = useState<Progress>(() => (daily ? loadDaily(mode) : { guesses: [], gaveUp: false }))
  const { guesses, gaveUp } = progress
  const found = guesses.includes(target.id)
  const over = found || gaveUp
  const hints = hintsFor(mode, target)
  const nextHint = hints.find(h => guesses.length < h.after)

  function update(next: Progress) {
    setProgress(next)
    if (daily) saveDaily(mode, next)
  }

  return (
    <>
      {mode === 'description' && !over && (
        <blockquote className="card clue-text">{target.description}</blockquote>
      )}

      {over ? (
        <Answer {...{ mode, target, daily, progress, found, onNext }} />
      ) : (
        <>
          <Search excluded={guesses} onPick={id => update({ guesses: [...guesses, id], gaveUp: false })} />
          {hints.filter(h => guesses.length >= h.after).map(h => (
            <p key={h.label} className="card hint"><b>{h.label}</b>{h.text}</p>
          ))}
          {guesses.length === 0 ? (
            <Help mode={mode} />
          ) : (
            nextHint && (
              <p className="note centered">
                Prochaine aide dans {nextHint.after - guesses.length} essai{nextHint.after - guesses.length > 1 ? 's' : ''}
              </p>
            )
          )}
        </>
      )}

      <ol className="guesses" aria-live="polite" aria-label="Tes essais">
        {[...guesses].reverse().map(id => (
          <Guess key={id} guess={TECHNIQUES.find(t => t.id === id)!} target={target} mode={mode} />
        ))}
      </ol>

      {!over && guesses.length > 0 && (
        <button type="button" className="btn btn-quiet" onClick={() => update({ guesses, gaveUp: true })}>
          Voir la réponse
        </button>
      )}
    </>
  )
}

function Search({ excluded, onPick }: { excluded: string[]; onPick: (id: string) => void }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const results = open || text ? searchTechniques(text, excluded) : []

  function pick(id: string) {
    setText('')
    setOpen(false)
    input.current?.blur() // ferme le clavier pour montrer le résultat
    onPick(id)
  }

  return (
    <form
      className="search"
      role="search"
      onSubmit={e => {
        e.preventDefault()
        if (text && results[0]) pick(results[0].id)
      }}
    >
      <input
        ref={input}
        className="field"
        type="text"
        aria-label="Nom de la technique"
        placeholder="Tape ou choisis une technique"
        autoComplete="off"
        autoCorrect="off"
        spellcheck={false}
        value={text}
        onFocus={() => setOpen(true)}
        onInput={e => setText(e.currentTarget.value)}
      />
      {(open || text) && (
        <ul className="results">
          {results.map(t => (
            <li key={t.id}>
              <button type="button" onClick={() => pick(t.id)}>{techniqueName(t.id)}</button>
            </li>
          ))}
          {results.length === 0 && <li className="note">Aucune technique ne correspond.</li>}
        </ul>
      )}
    </form>
  )
}

function Guess({ guess, target, mode }: { guess: Technique; target: Technique; mode: GuessMode }) {
  const correct = guess.id === target.id
  return (
    <li className="card guess">
      <p className="words">
        <span className="sr-only">{techniqueName(guess.id)}, {correct ? 'trouvé' : 'raté'}. </span>
        {sharedWords(guess, target).map(({ word, shared }) => (
          <span key={word} className={shared ? 'word good' : 'word'}>
            {word}
            <small>{WORDS[word]}</small>
          </span>
        ))}
      </p>
      {mode === 'indices' && (
        <ul className="clues">
          {compare(guess, target).map(clue => <ClueTile key={clue.label} clue={clue} />)}
        </ul>
      )}
    </li>
  )
}

function ClueTile({ clue: { label, value, match, arrow } }: { clue: Clue }) {
  return (
    <li className={`clue ${match}`}>
      <small>{label}</small>
      <b>{value}</b>
      <Icon name={arrow ? ARROWS[arrow] : (match === 'good' ? 'check' : match === 'near' ? 'near' : 'x')} size={18} />
      <span className="sr-only">
        {MATCH_LABELS[match]}{arrow && (arrow === 'up' ? ', la réponse est plus grande' : ', la réponse est plus petite')}
      </span>
    </li>
  )
}

function Help({ mode }: { mode: GuessMode }) {
  return (
    <section className="card">
      <h2>Comment jouer</h2>
      {mode === 'indices' ? (
        <ul className="legend">
          <li><span className="dot good"><Icon name="check" size={16} /></span>C’est la même chose que la réponse.</li>
          <li><span className="dot near"><Icon name="near" size={16} /></span>Tu es proche : même genre de travail, ou jambe et pied par exemple.</li>
          <li><span className="dot bad"><Icon name="x" size={16} /></span>Ce n’est pas ça.</li>
          <li><span className="dot"><Icon name="up" size={16} /></span>La réponse a un groupe du Gokyo plus élevé, ou plus de mots.</li>
          <li>Gokyo : les 40 projections rangées en cinq groupes. Corps : la partie du corps citée dans le nom.</li>
        </ul>
      ) : (
        <p className="note">Lis la description et retrouve la technique. Les mots de ton essai deviennent verts s’ils sont dans la réponse.</p>
      )}
      <p className="note">Essais illimités. Des aides arrivent si tu cherches longtemps.</p>
    </section>
  )
}

function Answer({ mode, target, daily, progress, found, onNext }: RoundProps & { progress: Progress; found: boolean }) {
  const [notice, setNotice] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [])
  const count = progress.guesses.length
  const family = FAMILIES[target.family]

  return (
    <>
      <div className="result-head pop">
        <Figure look={{ figure: 'champion', belt: 'black' }} mood={found ? 'happy' : 'calm'} size={150} />
        <p className="note">{found ? `Trouvée en ${count} essai${count > 1 ? 's' : ''} !` : 'La réponse était'}</p>
        <h1 ref={title} tabIndex={-1}>{techniqueName(target.id)}</h1>
        <p>{target.meaning}</p>
      </div>
      <section className="card">
        <p>{target.description}</p>
        <p className="note">
          {family.label}, {family.meaning}. {target.gokyo ? `Groupe ${target.gokyo} du Gokyo.` : 'Ne fait pas partie du Gokyo.'} À travailler avec ton professeur.
        </p>
      </section>
      <div className="stack">
        <button type="button" className="btn btn-primary" onClick={() => onNext(target.id)}>
          <Icon name="play" size={20} />
          Une autre technique
        </button>
        <button type="button" className="btn btn-secondary" onClick={async () => setNotice(await share(shareText(mode, target, progress, daily)))}>
          <Icon name="share" size={20} />
          Partager
        </button>
        <p className="note centered" role="status">{notice || (daily ? 'Nouvelle technique du jour demain.' : '')}</p>
      </div>
    </>
  )
}
