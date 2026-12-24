// Copie de secours : sans stockage, tout vaut quand même pour la visite en cours.
const memory = new Map<string, string>()

/** Accès au stockage local qui ne bloque jamais l'application (navigation privée, quota). */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory.get(key) ?? null
  }
}

export function writeStorage(key: string, value: string): void {
  memory.set(key, value)
  try {
    localStorage.setItem(key, value)
  } catch {
    // stockage indisponible : le réglage vaut pour cette visite seulement
  }
}
