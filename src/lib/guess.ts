import { FAMILIES, TECHNIQUES, techniqueName, wordsOf } from '../data/techniques'
import type { Technique } from '../data/techniques'
import { readStorage, writeStorage } from './storage'

export type GuessMode = 'indices' | 'description'
export type Match = 'good' | 'near' | 'bad'

export interface Clue {
  label: string
  value: string
  match: Match
  /** La réponse est plus grande ou plus petite que l'essai. */
  arrow?: 'up' | 'down'
}

// Un même mot s'écrit parfois de deux façons selon sa place dans le nom.
const VARIANTS: Record<string, string> = { barai: 'harai', koshi: 'goshi' }
const root = (word: string) => VARIANTS[word] ?? word

const BODY: Record<string, string> = {
  goshi: 'Hanche', ashi: 'Pied', hiza: 'Genou', mata: 'Cuisse', kata: 'Épaule', seoi: 'Dos', tai: 'Corps', ude: 'Bras', morote: 'Mains',
}
const LEG = ['Pied', 'Genou', 'Cuisse']

export function bodyPart({ id }: Technique): string {
  return wordsOf(id).map(w => BODY[root(w)]).find(Boolean) ?? 'Aucun'
}

export function sharedWords(guess: Technique, target: Technique): { word: string; shared: boolean }[] {
  const wanted = wordsOf(target.id).map(root)
  return wordsOf(guess.id).map(word => ({ word, shared: wanted.includes(root(word)) }))
}

const direction = (from: number, to: number) => (from === to ? undefined : to > from ? 'up' : 'down')

export function compare(guess: Technique, target: Technique): Clue[] {
  const sameGroup = FAMILIES[guess.family].group === FAMILIES[target.family].group
  const [part, wantedPart] = [bodyPart(guess), bodyPart(target)]
  const [length, wantedLength] = [wordsOf(guess.id).length, wordsOf(target.id).length]
  return [
    {
      label: 'Famille',
      value: FAMILIES[guess.family].label,
      match: guess.family === target.family ? 'good' : sameGroup ? 'near' : 'bad',
    },
    {
      label: 'Gokyo',
      value: guess.gokyo ? `Groupe ${guess.gokyo}` : 'Hors',
      match: guess.gokyo === target.gokyo ? 'good' : guess.gokyo && target.gokyo ? 'near' : 'bad',
      arrow: guess.gokyo && target.gokyo ? direction(guess.gokyo, target.gokyo) : undefined,
    },
    {
      label: 'Corps',
      value: part,
      match: part === wantedPart ? 'good' : LEG.includes(part) && LEG.includes(wantedPart) ? 'near' : 'bad',
    },
    {
      label: 'Mots',
      value: String(length),
      match: length === wantedLength ? 'good' : 'bad',
      arrow: direction(length, wantedLength),
    },
  ]
}

const simplify = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/barai/g, 'harai').replace(/koshi/g, 'goshi')

/** Techniques dont le nom contient le texte tapé, sans tenir compte des tirets, espaces et accents. */
export function searchTechniques(text: string, excluded: readonly string[] = []): Technique[] {
  const query = simplify(text)
  const rank = (t: Technique) => (simplify(t.id).startsWith(query) ? 0 : 1)
  return TECHNIQUES.filter(t => !excluded.includes(t.id) && simplify(t.id).includes(query)).sort(
    (a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id),
  )
}

// ── Technique du jour ─────────────────────────
// Le site n'a pas de serveur : la date suffit à retrouver la même technique sur chaque appareil.

/** Numéro du jour, à la date de l'appareil. */
export function dayNumber(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
}

/** Mélange toujours identique pour une même graine. */
function seededOrder(length: number, seed: number): number[] {
  const order = Array.from({ length }, (_, i) => i)
  let state = seed
  for (let i = length - 1; i > 0; i--) {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0
    const j = Math.floor(((state ^ (state >>> 13)) >>> 0) / 0x1_0000_0000 * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  return order
}

/** Chaque technique passe une fois avant qu'une autre ne revienne. */
export function dailyTechnique(mode: GuessMode, day = dayNumber()): Technique {
  const count = TECHNIQUES.length
  const cycle = Math.floor(day / count)
  const order = seededOrder(count, cycle * 2 + (mode === 'indices' ? 1 : 2))
  return TECHNIQUES[order[day % count]!]!
}

export function randomTechnique(except?: string): Technique {
  const others = TECHNIQUES.filter(t => t.id !== except)
  return others[Math.floor(Math.random() * others.length)]!
}

export interface Progress {
  guesses: string[]
  gaveUp: boolean
}

const storageKey = (mode: GuessMode) => `guess_${mode}`

export function loadDaily(mode: GuessMode, day = dayNumber()): Progress {
  try {
    const saved = JSON.parse(readStorage(storageKey(mode)) ?? '') as { day: number; guesses: string[]; gaveUp: boolean }
    if (saved.day === day && Array.isArray(saved.guesses)) {
      const known = saved.guesses.filter(id => TECHNIQUES.some(t => t.id === id))
      return { guesses: known, gaveUp: saved.gaveUp === true }
    }
  } catch {
    // rien d'enregistré, ou contenu illisible : nouvelle partie
  }
  return { guesses: [], gaveUp: false }
}

export function saveDaily(mode: GuessMode, progress: Progress, day = dayNumber()): void {
  writeStorage(storageKey(mode), JSON.stringify({ day, ...progress }))
}

// ── Indices et partage ────────────────────────

/** Aides débloquées au fil des essais ratés. */
export function hintsFor(mode: GuessMode, target: Technique): { after: number; label: string; text: string }[] {
  const { label, meaning } = FAMILIES[target.family]
  const firstWord = { after: 7, label: 'Premier mot', text: techniqueName(wordsOf(target.id)[0]!) }
  return mode === 'indices'
    ? [{ after: 4, label: 'Description', text: target.description }, firstWord]
    : [{ after: 3, label: 'Famille', text: `${label}, ${meaning}` }, { ...firstWord, after: 5 }]
}

const SQUARES: Record<Match, string> = { good: '🟩', near: '🟧', bad: '🟥' }

export function shareText(mode: GuessMode, target: Technique, { guesses, gaveUp }: Progress, daily: boolean): string {
  const title = daily ? 'Technique du jour' : 'Devine la technique'
  const count = `${guesses.length} essai${guesses.length > 1 ? 's' : ''}`
  const rows = guesses.map(id => {
    if (mode === 'description') return id === target.id ? '🟩' : '🟥'
    return compare(TECHNIQUES.find(t => t.id === id)!, target).map(c => SQUARES[c.match]).join('')
  })
  const grid = rows.join(mode === 'description' ? '' : '\n')
  return [`🥋 ShareJudo, ${title} (${mode})`, gaveUp ? 'Pas trouvée cette fois' : `Trouvée en ${count}`, grid].filter(Boolean).join('\n')
}
