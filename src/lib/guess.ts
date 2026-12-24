import { FAMILIES, isGround, TECHNIQUES, techniqueName, wordsOf } from '../data/techniques'
import type { Technique } from '../data/techniques'
import { readStorage, writeStorage } from './storage'

export type GuessMode = 'indices' | 'description'
/** Travail choisi avant de jouer : toutes les techniques, debout (tachi-waza) ou au sol (ne-waza). */
export type Scope = 'tout' | 'tachi' | 'ne'
export type Match = 'good' | 'near' | 'bad'

export interface Clue {
  label: string
  value: string
  match: Match
  /** Sens de la valeur à trouver par rapport à l'essai. */
  arrow?: 'up' | 'down'
}

// Un même mot s'écrit parfois de deux façons selon sa place dans le nom.
const VARIANTS: Record<string, string> = { barai: 'harai', koshi: 'goshi' }
const root = (word: string) => VARIANTS[word] ?? word

const BODY: Record<string, string> = {
  goshi: 'Hanche', ashi: 'Pied, jambe', hiza: 'Genou', mata: 'Cuisse', kata: 'Épaule', seoi: 'Dos', tai: 'Corps', ude: 'Bras',
  morote: 'Mains', ryote: 'Mains', katate: 'Mains', te: 'Mains', waki: 'Aisselle', hara: 'Ventre', do: 'Tronc',
}
const LEG = ['Pied, jambe', 'Genou', 'Cuisse']

export function bodyPart({ id }: Technique): string {
  if (id === 'kata-juji-jime') return 'Aucun' // kata n'y désigne pas l'épaule
  return wordsOf(id).map(w => BODY[root(w)]).find(Boolean) ?? 'Aucun'
}

export const techniquesOf = (scope: Scope): Technique[] =>
  scope === 'tout' ? TECHNIQUES : TECHNIQUES.filter(t => isGround(t) === (scope === 'ne'))

/** Le Gokyo ne range que des projections : au sol, on regarde si la technique est dans le katame-no-kata. */
export const seriesLabel: Record<Scope, string> = { tout: 'Gokyo, kata', tachi: 'Gokyo', ne: 'Kata' }

function series({ gokyo, kata }: Technique, scope: Scope): string {
  if (scope === 'ne') return kata ? 'Oui' : 'Non'
  return gokyo ? `Groupe ${gokyo}` : kata ? 'Kata' : 'Hors'
}

const direction = (from: number, to: number) => (from === to ? undefined : to > from ? 'up' : 'down')

export function compare(guess: Technique, target: Technique, scope: Scope = 'tout'): Clue[] {
  // Au sol, toutes les familles sont du même genre : « proche » n'apprendrait rien.
  const sameGroup = scope !== 'ne' && FAMILIES[guess.family].group === FAMILIES[target.family].group
  const [part, wantedPart] = [bodyPart(guess), bodyPart(target)]
  const [length, wantedLength] = [wordsOf(guess.id).length, wordsOf(target.id).length]
  return [
    {
      label: 'Famille',
      value: FAMILIES[guess.family].label,
      match: guess.family === target.family ? 'good' : sameGroup ? 'near' : 'bad',
    },
    {
      label: seriesLabel[scope],
      value: series(guess, scope),
      match: series(guess, scope) === series(target, scope) ? 'good' : guess.gokyo && target.gokyo ? 'near' : 'bad',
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

/** Techniques dont le nom, ou un mot du nom, commence par le texte tapé. Tirets, espaces et accents ne comptent pas. */
export function searchTechniques(text: string, excluded: readonly string[] = [], scope: Scope = 'tout'): Technique[] {
  const query = simplify(text)
  if (!query) return []
  // Rang du mot à partir duquel le texte correspond : 0 pour le début du nom.
  const rank = ({ id }: Technique) => wordsOf(id).findIndex((_, i, words) => simplify(words.slice(i).join('')).startsWith(query))
  return techniquesOf(scope).filter(t => !excluded.includes(t.id) && rank(t) >= 0).sort(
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
export function dailyTechnique(mode: GuessMode, scope: Scope = 'tout', day = dayNumber()): Technique {
  const pool = techniquesOf(scope)
  const cycle = Math.floor(day / pool.length)
  const game = SCOPES.indexOf(scope) * 2 + (mode === 'indices' ? 1 : 2)
  return pool[seededOrder(pool.length, cycle * 6 + game)[day % pool.length]!]!
}

export function randomTechnique(scope: Scope, except?: string): Technique {
  const others = techniquesOf(scope).filter(t => t.id !== except)
  return others[Math.floor(Math.random() * others.length)]!
}

/** Temps restant avant la prochaine technique du jour, au format 05:42:09. */
export function timeToNextDay(now = new Date()): string {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const seconds = Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000))
  return [seconds / 3600, (seconds / 60) % 60, seconds % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':')
}

const storageKey = (mode: GuessMode, scope: Scope) => `guess_${mode}_${scope}`

export const SCOPES: Scope[] = ['tout', 'tachi', 'ne']
export const lastScope = (): Scope => SCOPES.find(s => s === readStorage('guess_scope')) ?? 'tout'
export const rememberScope = (scope: Scope) => writeStorage('guess_scope', scope)

/** Essais déjà faits aujourd'hui, du plus ancien au plus récent. */
export function loadDaily(mode: GuessMode, scope: Scope, day = dayNumber()): string[] {
  try {
    const saved = JSON.parse(readStorage(storageKey(mode, scope)) ?? '') as { day: number; guesses: string[] }
    if (saved.day === day && Array.isArray(saved.guesses)) {
      return saved.guesses.filter(id => TECHNIQUES.some(t => t.id === id))
    }
  } catch {
    // rien d'enregistré, ou contenu illisible : nouvelle partie
  }
  return []
}

export function saveDaily(mode: GuessMode, scope: Scope, guesses: string[], day = dayNumber()): void {
  writeStorage(storageKey(mode, scope), JSON.stringify({ day, guesses }))
}

// ── Indices et partage ────────────────────────

export interface Hint {
  /** Nombre d'essais qui débloque l'indice. */
  after: number
  facts: { label: string; value: string }[]
}

/** Trois indices par partie, que l'on choisit d'ouvrir ou non une fois débloqués. */
export function hintsFor(mode: GuessMode, target: Technique, scope: Scope = 'tout'): Hint[] {
  const words = wordsOf(target.id)
  const family = { label: 'Famille', value: FAMILIES[target.family].label }
  const firstWord = { label: 'Premier mot', value: techniqueName(words[0]!) }
  return mode === 'indices'
    ? [
        { after: 4, facts: [family] },
        { after: 6, facts: [{ label: 'Description', value: target.description }] },
        { after: 8, facts: [firstWord] },
      ]
    : [
        { after: 2, facts: [family, { label: 'Corps', value: bodyPart(target) }] },
        { after: 3, facts: [{ label: seriesLabel[scope], value: series(target, scope) }, { label: 'Mots', value: String(words.length) }] },
        { after: 4, facts: [firstWord] },
      ]
}

const SQUARES: Record<Match, string> = { good: '🟩', near: '🟧', bad: '🟥' }

export function shareText(mode: GuessMode, target: Technique, guesses: string[], daily: boolean, scope: Scope = 'tout'): string {
  const title = daily ? 'Technique du jour' : 'Devine la technique'
  const rows = guesses.map(id => {
    if (mode === 'description') return id === target.id ? '🟩' : '🟥'
    return compare(TECHNIQUES.find(t => t.id === id)!, target, scope).map(c => SQUARES[c.match]).join('')
  })
  return [
    `🥋 ShareJudo, ${title} (${mode}${{ tout: '', tachi: ', tachi-waza', ne: ', ne-waza' }[scope]})`,
    `Trouvée en ${guesses.length} essai${guesses.length > 1 ? 's' : ''}`,
    rows.join(mode === 'description' ? '' : '\n'),
  ].join('\n')
}
