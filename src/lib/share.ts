/** Partage par le téléphone, ou copie. Renvoie le message à afficher, vide s'il n'y a rien à dire. */
export async function share(text: string, url = window.location.origin): Promise<string> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Quiz Culture Judo', text, url })
      return ''
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return ''
    }
  }
  return copy(text, url)
}

/** Copie le texte et l'adresse du site. Renvoie le message à afficher. */
export async function copy(text: string, url = window.location.origin): Promise<string> {
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'Score copié : colle-le où tu veux.'
  } catch {
    return 'Le partage n’est pas disponible sur cet appareil.'
  }
}
