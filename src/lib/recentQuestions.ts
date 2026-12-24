const KEY = 'recent_questions'
const MAX = 60

/** Identifiants des dernières questions posées, de la plus ancienne à la plus récente. */
export function getRecentQuestions(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return [] // stockage bloqué ou contenu illisible : on joue sans historique
  }
}

export function rememberQuestion(id: string): void {
  try {
    const ids = [...getRecentQuestions().filter(other => other !== id), id]
    localStorage.setItem(KEY, JSON.stringify(ids.slice(-MAX)))
  } catch {
    // stockage indisponible : sans effet sur la partie
  }
}
