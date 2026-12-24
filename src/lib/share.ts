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
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'Score copié : colle-le où tu veux.'
  } catch {
    return 'Le partage n’est pas disponible sur cet appareil.'
  }
}
