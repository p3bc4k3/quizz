import { useEffect, useRef, useState } from 'preact/hooks'
import { FAMILIES, TECHNIQUES, techniqueName, wordMeaning, wordsOf } from '../data/techniques'
import type { Technique } from '../data/techniques'
import {
  CHOICE_AFTER, choicesFor, compare, dailyTechnique, dayNumber, hintsFor, lastScope, loadDaily, matchOf, randomTechnique, rememberScope, saveDaily, SCOPES, searchTechniques, seriesLabel, shareText, timeToNextDay,
} from '../lib/guess'
import type { Clue, GuessMode, Hint, Scope } from '../lib/guess'
import { recordGuess } from '../lib/progress'
import type { Gain } from '../lib/progress'
import { Link, useSearchParams } from '../lib/router'
import { copy, share } from '../lib/share'
import { Figure } from '../ui/Figure'
import { Icon } from '../ui/Icon'
import { Heading, pill } from '../ui/Layout'
import { Petals } from '../ui/Petals'
import { GainCard } from '../ui/Progress'

const MODES: { id: GuessMode; label: string }[] = [
  { id: 'indices', label: 'Indices' },
  { id: 'description', label: 'Description' },
]
const SCOPE_LABELS: Record<Scope, string> = { tout: 'Tout', tachi: 'Tachi-waza', ne: 'Ne-waza' }
const SCOPE_NOTES: Record<Scope, string> = { tout: 'debout et au sol', tachi: 'travail debout', ne: 'travail au sol' }
const ARROWS = { up: 'up', down: 'fall' } as const
const MATCH_ICONS = { good: 'check', near: 'near', bad: 'x' } as const
const MATCH_LABELS = { good: 'identique', near: 'proche', bad: 'différent' }
/** Temps laissé pour voir les cases du dernier essai avant l'écran de victoire. */
const WIN_DELAY: Record<GuessMode, number> = { indices: 1600, description: 700 }

/** /devine?mode=indices ou description, &travail=tout, tachi ou ne */
export function GuessPage() {
  const params = useSearchParams()
  const mode: GuessMode = MODES.find(m => m.id === params.get('mode'))?.id ?? 'indices'
  const scope = SCOPES.find(s => s === params.get('travail')) ?? lastScope()
  useEffect(() => rememberScope(scope), [scope])
  // Technique libre en cours ; sans elle, on joue la technique du jour.
  const [free, setFree] = useState<{ game: string; target: Technique; rare: boolean }>()
  const game = `${mode}-${scope}`
  const target = free?.game === game ? free.target : undefined
  const rare = !!target && !!free?.rare
  const play = (withRare: boolean, current?: string) => setFree({ game, target: randomTechnique(scope, withRare, current), rare: withRare })

  return (
    <main className="screen fade-in">
      <Heading title="Devine la technique" sub={`${target ? 'Partie libre' : 'La technique du jour'}, ${SCOPE_NOTES[scope]}`} back="/" />
      <div className="switches">
        <nav className="switch pill-nav" aria-label="Mode de jeu" style={pill(MODES.length, MODES.findIndex(m => m.id === mode))}>
          {MODES.map(m => (
            <Link key={m.id} to={`/devine?mode=${m.id}&travail=${scope}`} replace className="switch-item" aria-current={mode === m.id ? 'page' : undefined}>
              {m.label}
            </Link>
          ))}
        </nav>
        <nav className="switch switch-small pill-nav" aria-label="Techniques à deviner" style={pill(SCOPES.length, SCOPES.indexOf(scope))}>
          {SCOPES.map(s => (
            <Link key={s} to={`/devine?mode=${mode}&travail=${s}`} replace className="switch-item" aria-current={scope === s ? 'page' : undefined}>
              {SCOPE_LABELS[s]}
            </Link>
          ))}
        </nav>
      </div>
      <Round
        key={`${game}-${target?.id ?? 'jour'}`}
        mode={mode}
        scope={scope}
        target={target ?? dailyTechnique(mode, scope)}
        daily={!target}
        rare={rare}
        onNext={current => play(rare, current)}
        onRare={() => play(!rare, target?.id)}
        onDaily={() => setFree(undefined)}
      />
    </main>
  )
}

interface RoundProps {
  mode: GuessMode
  scope: Scope
  target: Technique
  daily: boolean
  /** Partie libre avec les techniques peu enseignées. */
  rare: boolean
  onNext: (currentId: string) => void
}

function Round({ onDaily, onRare, ...round }: RoundProps & { onDaily: () => void; onRare: () => void }) {
  const { mode, scope, target, daily, rare, onNext } = round
  const [guesses, setGuesses] = useState(() => (daily ? loadDaily(mode, scope) : []))
  const found = guesses.includes(target.id)
  const [won, setWon] = useState(found)
  const [gain, setGain] = useState<Gain>()
  useEffect(() => {
    if (!found || won) return
    const timer = setTimeout(() => setWon(true), WIN_DELAY[mode])
    return () => clearTimeout(timer)
  }, [found, won, mode])

  function add(id: string) {
    const next = [...guesses, id]
    setGuesses(next)
    if (daily) saveDaily(mode, scope, next)
    if (id === target.id) setGain(recordGuess(daily))
  }

  return (
    <>
      {won ? (
        <Victory {...round} guesses={guesses} gain={gain} />
      ) : (
        <>
          {mode === 'description' && <Steps technique={target} />}
          {guesses.length > 0 && <Hints hints={hintsFor(mode, target, scope)} tries={guesses.length} />}
          {!found && <Search scope={scope} rare={rare} excluded={guesses} onPick={add} />}
          {!found && guesses.length >= CHOICE_AFTER[mode] && <Choices technique={target} {...{ scope, rare, guesses }} onPick={add} />}
        </>
      )}

      {guesses.length > 0 ? (
        <Tries {...{ mode, scope, target, guesses }} />
      ) : (
        <>
          {daily && (
            <p className="note centered">Technique d’hier : <b>{techniqueName(dailyTechnique(mode, scope, dayNumber() - 1).id)}</b></p>
          )}
          <Help mode={mode} scope={scope} />
        </>
      )}

      {!won && (
        <button type="button" className="btn btn-quiet" onClick={() => (daily ? onNext(target.id) : onDaily())}>
          {daily ? 'Jouer sans limite' : 'Revenir à la technique du jour'}
        </button>
      )}
      {!won && !daily && (
        <button type="button" className="btn btn-quiet" aria-pressed={rare} onClick={onRare}>
          {rare ? 'Garder les techniques connues' : 'Ajouter les techniques rares'}
        </button>
      )}
    </>
  )
}

const STEP_LABELS = ['Départ', 'Geste', 'Résultat']

function Steps({ technique }: { technique: Technique }) {
  return (
    <ol className="card guess-steps">
      {technique.steps.map((step, i) => <li key={step}><b>{STEP_LABELS[i]}</b>{step}</li>)}
    </ol>
  )
}

/** Dernier coup de pouce : quatre noms, dont le bon. */
function Choices({ technique, scope, rare, guesses, onPick }: { technique: Technique; scope: Scope; rare: boolean; guesses: string[]; onPick: (id: string) => void }) {
  return (
    <section className="stack" aria-label="Choisir entre quatre noms">
      <p className="note centered">Coup de pouce : la technique est l’une de ces quatre.</p>
      <div className="four">
        {choicesFor(technique, scope, rare).map(t => (
          <button key={t.id} type="button" className="btn btn-secondary" disabled={guesses.includes(t.id)} onClick={() => onPick(t.id)}>{techniqueName(t.id)}</button>
        ))}
      </div>
    </section>
  )
}

function Search({ scope, rare, excluded, onPick }: { scope: Scope; rare: boolean; excluded: string[]; onPick: (id: string) => void }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const results = searchTechniques(text, excluded, scope, rare)

  function pick(id: string) {
    setText('')
    setOpen(false)
    onPick(id)
  }

  return (
    <form
      className="search"
      role="search"
      onSubmit={e => {
        e.preventDefault()
        if (text.trim() && results[0]) pick(results[0].id)
      }}
    >
      <input
        ref={input}
        className="field"
        type="text"
        aria-label="Nom de la technique"
        placeholder="Tape un nom, ou ouvre la liste"
        autoComplete="off"
        autoCorrect="off"
        spellcheck={false}
        value={text}
        onInput={e => setText(e.currentTarget.value)}
      />
      <button type="button" className="list-open" aria-label="Voir la liste des techniques" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'x' : 'down'} size={20} />
      </button>
      {(open || text.trim()) && (
        <ul className="results">
          {results.map(t => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  input.current?.blur() // ferme le clavier pour montrer le résultat
                  pick(t.id)
                }}
              >
                {techniqueName(t.id)}
                <small>{t.meaning}</small>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="note">Aucune technique ne correspond.</li>}
        </ul>
      )}
    </form>
  )
}

/** Compte à rebours, puis indices que l'on ouvre seulement si on le souhaite. */
function Hints({ hints, tries }: { hints: Hint[]; tries: number }) {
  const [shown, setShown] = useState<number>()
  const wait = hints[0]!.after - tries
  if (wait > 0) return <p className="hint-count">Indice dans {wait} essai{wait > 1 ? 's' : ''}</p>
  if (shown === undefined) {
    return (
      <button type="button" className="btn btn-secondary hint-open" onClick={() => setShown(0)}>
        <Icon name="open" size={20} />
        Voir un indice
      </button>
    )
  }
  return (
    <section className="card hints" aria-label="Indices">
      <div className="hint-tabs">
        <div className="pill-nav" style={pill(hints.length, shown)}>
          {hints.map(({ after }, i) => (
            <button key={after} type="button" className="hint-tab" aria-pressed={shown === i} disabled={tries < after} onClick={() => setShown(i)}>
              <Icon name={tries < after ? 'lock' : 'open'} size={16} />
              Indice {i + 1}
              {tries < after && <span className="sr-only">, dans {after - tries} essais</span>}
            </button>
          ))}
        </div>
        <button type="button" className="hint-tab hint-close" aria-label="Fermer les indices" onClick={() => setShown(undefined)}>
          <Icon name="x" size={18} />
        </button>
      </div>
      <dl className="facts">
        {hints[shown]!.facts.map(({ label, value }) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </section>
  )
}

function Tries({ mode, scope, target, guesses }: { mode: GuessMode; scope: Scope; target: Technique; guesses: string[] }) {
  const newestFirst = [...guesses].reverse().map(id => TECHNIQUES.find(t => t.id === id)!)
  if (mode !== 'indices') {
    return (
      <ul className="tries" aria-live="polite" aria-label="Techniques essayées">
        {newestFirst.map(t => (
          <li key={t.id} className={`try ${matchOf(t, target)}`}>
            <span>{techniqueName(t.id)}{matchOf(t, target) === 'near' && <small>même famille</small>}</span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <table className="board" aria-label="Techniques essayées">
      <thead>
        <tr>{['Technique', 'Famille', seriesLabel[scope], 'Corps', 'Mots'].map(name => <th key={name} scope="col">{name}</th>)}</tr>
      </thead>
      <tbody aria-live="polite">
        {newestFirst.map(t => (
          <tr key={t.id} className="guess">
            <th scope="row">{techniqueName(t.id)}</th>
            {compare(t, target, scope).map(clue => <ClueTile key={clue.label} clue={clue} />)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ClueTile({ clue: { value, match, arrow } }: { clue: Clue }) {
  return (
    <td className={`clue ${match}`}>
      {value}
      <Icon name={arrow ? ARROWS[arrow] : MATCH_ICONS[match]} size={16} />
      <span className="sr-only">
        , {MATCH_LABELS[match]}{arrow && (arrow === 'up' ? ', il faut plus' : ', il faut moins')}
      </span>
    </td>
  )
}

function Help({ mode, scope }: { mode: GuessMode; scope: Scope }) {
  return (
    <section className="card">
      <h2>Comment jouer</h2>
      {mode === 'indices' ? (
        <ul className="legend">
          <li><span className="dot good"><Icon name="check" size={16} /></span>Pareil que la technique à trouver.</li>
          <li><span className="dot near"><Icon name="near" size={16} /></span>{scope === 'ne' ? 'Proche : genou et jambe, par exemple.' : 'Proche : même genre de travail, ou genou et cuisse par exemple.'}</li>
          <li><span className="dot bad"><Icon name="x" size={16} /></span>Différent de la technique à trouver.</li>
          <li><span className="dot"><Icon name="up" size={16} /></span>{scope === 'ne' ? 'Il faut plus de mots dans le nom.' : 'Il faut un groupe du Gokyo plus élevé, ou plus de mots.'}</li>
          {scope !== 'ne' && <li>Gokyo : les 40 projections rangées en cinq groupes.</li>}
          {scope !== 'tachi' && <li>Kata : la technique au sol fait partie des 15 du katame-no-kata.</li>}
          <li>Corps : la partie du corps citée dans le nom.</li>
        </ul>
      ) : (
        <ul className="legend">
          <li>Lis les trois étapes et retrouve le nom. « Tu » es celui qui fait la technique.</li>
          <li><span className="dot near"><Icon name="near" size={16} /></span>Même famille que la technique à trouver.</li>
        </ul>
      )}
      <p className="note">Tu joues jusqu’à ce que tu trouves, avec autant d’essais que tu veux. Des indices se débloquent en chemin, puis un choix entre quatre noms.</p>
    </section>
  )
}

function Victory({ mode, scope, target, daily, guesses, gain, onNext }: RoundProps & { guesses: string[]; gain?: Gain }) {
  const [notice, setNotice] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [])
  const count = guesses.length
  const family = FAMILIES[target.family]
  const other = MODES[(MODES.findIndex(m => m.id === mode) + 1) % MODES.length]!
  const result = shareText(mode, target, guesses, daily, scope)

  return (
    <>
      <Petals count={22} burst />
      <div className="result-head">
        <Figure look={{ figure: 'champion', belt: 'black' }} mood="joy" size={150} live />
        <h1 ref={title} tabIndex={-1}>Victoire !</h1>
        <p>Tu as deviné <b className="is-ok">{techniqueName(target.id)}</b> en {count} essai{count > 1 ? 's' : ''}.</p>
      </div>
      <section className="card">
        <p className="words">
          {wordsOf(target.id).map(word => (
            <span key={word} className="word">{word}<small>{wordMeaning(target, word)}</small></span>
          ))}
        </p>
        <p>{target.steps.join(' ')}</p>
        <p className="note">
          {family.label}, {family.meaning}. {target.gokyo ? `Groupe ${target.gokyo} du Gokyo.` : target.kata ? 'Présentée dans le katame-no-kata.' : ''} À travailler avec ton professeur.
        </p>
      </section>
      {gain && <GainCard gain={gain} />}
      {daily && <Countdown />}
      <div className="stack">
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={async () => setNotice(await share(result))}>
            <Icon name="share" size={20} />
            Partager
          </button>
          <button type="button" className="btn btn-secondary" onClick={async () => setNotice(await copy(result))}>Copier</button>
        </div>
        <p className="note centered" role="status">{notice}</p>
        <button type="button" className="btn btn-primary" onClick={() => onNext(target.id)}>
          <Icon name="play" size={20} />
          {daily ? 'Jouer sans limite' : 'Une autre technique'}
        </button>
        <Link className="btn btn-secondary" to={`/devine?mode=${other.id}&travail=${scope}`} replace>Passer au mode {other.label}</Link>
      </div>
    </>
  )
}

function Countdown() {
  const [left, setLeft] = useState(() => timeToNextDay())
  useEffect(() => {
    const timer = setInterval(() => setLeft(timeToNextDay()), 1000)
    return () => clearInterval(timer)
  }, [])
  return <p className="note centered">Prochaine technique du jour dans <b className="countdown">{left}</b></p>
}
