/** Accès au stockage local qui ne bloque jamais l'application (navigation privée, quota). */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // stockage indisponible : le réglage vaut pour cette visite seulement
  }
}
