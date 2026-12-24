import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { REVISION_CARDS } from '../data/revisionCards'
import { MAIN_LOOK, themeOfCategory } from '../data/themes'
import { recordSeen } from '../lib/fiches'
import { getMotion } from '../lib/motion'
import { Link, Redirect, useSearchParams } from '../lib/router'
import type { RevisionCard } from '../types/quiz'
import { Icon } from '../ui/Icon'
import { SlideContent } from '../ui/Slide'

export function FichePage() {
  const id = useSearchParams().get('id')
  const card = REVISION_CARDS.find(c => c.id === id)
  return card ? <Fiche card={card} /> : <Redirect to="/revision" />
}

/** L'image et le texte d'une carte. Quand le texte ne tient pas, un bouton invite à le faire monter. */
function Scene({ children }: { children: ComponentChildren }) {
  const [more, setMore] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const check = () => {
    const el = box.current
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 6)
  }

  useEffect(() => {
    check()
    if (typeof ResizeObserver === 'undefined' || !box.current) return
    const observer = new ResizeObserver(check)
    for (const el of [box.current, ...box.current.children]) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={box} onScroll={check}>{children}</div>
      {more && (
        <button type="button" className="more" onClick={() => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: getMotion() === 'reduced' ? 'auto' : 'smooth' })}>
          Lire la suite<Icon name="down" size={16} />
        </button>
      )}
    </>
  )
}

/** Fiche de révision : des cartes illustrées, à faire glisser au doigt ou avec les boutons. */
function Fiche({ card }: { card: RevisionCard }) {
  const [index, setIndex] = useState(0)
  const deck = useRef<HTMLDivElement>(null)
  const theme = themeOfCategory(card.category)
  const last = card.slides.length - 1

  useEffect(() => recordSeen(card.id, index + 1), [card, index])

  function go(to: number) {
    const el = deck.current
    // Le défilement met l'index à jour ; sans lui, on le change directement.
    if (el?.scrollTo && el.clientWidth) el.scrollTo({ left: to * el.clientWidth, behavior: getMotion() === 'reduced' ? 'auto' : 'smooth' })
    else setIndex(to)
  }

  return (
    <main className="screen fiche fade-in" style={`--theme:${theme?.color}`}>
      <div className="game-top">
        <Link to="/revision" className="icon-btn" aria-label="Fermer la fiche"><Icon name="x" /></Link>
        <h1>{card.title}</h1>
        <span className="game-count" aria-live="polite" aria-label={`Carte ${index + 1} sur ${last + 1}`}>{index + 1}/{last + 1}</span>
      </div>
      <div className="fiche-steps" aria-hidden="true">
        {card.slides.map((slide, i) => <i key={slide.title} className={i <= index ? 'on' : ''} />)}
      </div>
      <div
        ref={deck}
        className="deck"
        tabIndex={0}
        role="region"
        aria-label={card.title}
        onScroll={e => setIndex(Math.min(last, Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)))}
      >
        {card.slides.map((slide, i) => (
          <article key={slide.title} className={i === index ? 'slide-card on' : 'slide-card'}>
            <Scene><SlideContent slide={slide} look={theme?.look ?? MAIN_LOOK} live={i === index} /></Scene>
          </article>
        ))}
      </div>
      <div className="fiche-foot">
        <button type="button" className="icon-btn" aria-label="Carte précédente" disabled={index === 0} onClick={() => go(index - 1)}><Icon name="back" /></button>
        {index < last || !theme
          ? <button type="button" className="btn btn-primary" disabled={index === last} onClick={() => go(index + 1)}>Continuer<Icon name="right" size={20} /></button>
          : <Link className="btn btn-primary" to={`/partie?theme=${theme.id}`}><Icon name="play" size={20} />Me tester sur ce thème</Link>}
      </div>
    </main>
  )
}
