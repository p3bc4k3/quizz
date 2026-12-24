import { useState } from 'preact/hooks'
import type { Slide } from '../types/quiz'
import { Belt } from './Belt'
import { Figure } from './Figure'
import type { FigureLook } from './Figure'
import { Icon } from './Icon'

const ARTS = import.meta.glob<string>('../assets/fiches/*.webp', { eager: true, import: 'default' })
/** Illustration d'une fiche, modélisée dans scripts/figurines/fiches.js. */
export const ficheImage = (id: string): string | undefined => ARTS[`../assets/fiches/${id}.webp`]

export const Art = ({ id }: { id: string }) => <img className="art" alt="" src={ficheImage(id)} />

/** Mot japonais d'un côté, sens de l'autre. */
function Flip({ word, meaning, kanji }: { word: string; meaning: string; kanji?: string }) {
  const [turned, setTurned] = useState(false)
  return (
    <button type="button" className={turned ? 'flip turned' : 'flip'} aria-expanded={turned} onClick={() => setTurned(!turned)}>
      <span className="flip-front">
        {kanji && <i lang="ja" aria-hidden="true">{kanji}</i>}
        <b>{word}</b>
      </span>
      <span className="flip-back" aria-hidden={!turned}>{meaning}</span>
    </button>
  )
}

/** Contenu d'une carte. `live` : la carte est à l'écran, son personnage bouge. */
export function SlideContent({ slide, look, live }: { slide: Slide; look: FigureLook; live: boolean }) {
  const { title, sub, art, kanji, text, points, forbidden, ordered, words, dates, numbers, belts, pictures } = slide
  const List = ordered ? 'ol' : 'ul'
  return (
    <>
      {!pictures && (
        <div className="slide-art" aria-hidden="true">
          {art ? <Art id={art} /> : <Figure look={look} live={live} mood="happy" />}
          {kanji && <span className="kanji" lang="ja">{kanji}</span>}
        </div>
      )}
      <div className="slide-body">
        <header>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </header>
        {numbers?.map(([value, label]) => <p key={value} className={numbers.length > 2 ? 'number inline' : 'number'}><b>{value}</b>{label}</p>)}
        {belts && (
          <ul className="belts">
            {belts.map(b => <li key={b.label}><Belt left={b.left} right={b.right} /><span><b>{b.label}</b>{b.sub && <small>{b.sub}</small>}</span></li>)}
          </ul>
        )}
        {dates && (
          <ol className="dates">
            {dates.map(([year, event]) => <li key={year}><b>{year}</b>{event}</li>)}
          </ol>
        )}
        {points && (
          <List className={forbidden ? 'keys forbidden' : 'keys'}>
            {points.map((point, i) => <li key={point}><i aria-hidden="true">{ordered ? i + 1 : <Icon name={forbidden ? 'x' : 'check'} size={13} />}</i>{point}</li>)}
          </List>
        )}
        {words && (
          <>
            <div className="flips">{words.map(([word, meaning, k]) => <Flip key={word} word={word} meaning={meaning} kanji={k} />)}</div>
            <p className="tip"><Icon name="redo" size={15} />Touche une carte pour la retourner</p>
          </>
        )}
        {pictures && (
          <ul className="pictures">
            {pictures.map(([id, label, meaning]) => <li key={id}><span><Art id={id} /></span><b>{label}</b><small>{meaning}</small></li>)}
          </ul>
        )}
        {text?.map(t => <p key={t} className="text">{t}</p>)}
      </div>
    </>
  )
}
