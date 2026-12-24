import { readStorage, writeStorage } from './storage'

const KEY = 'fiches'

/** Nombre de cartes déjà vues dans chaque fiche de révision. */
export function readSeen(): Record<string, number> {
  try {
    const value: unknown = JSON.parse(readStorage(KEY) ?? '{}')
    return value && typeof value === 'object' ? (value as Record<string, number>) : {}
  } catch {
    return {}
  }
}

export function recordSeen(id: string, count: number): void {
  const seen = readSeen()
  if (count > (seen[id] ?? 0)) writeStorage(KEY, JSON.stringify({ ...seen, [id]: count }))
}
