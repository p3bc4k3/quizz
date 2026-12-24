import type { ComponentChildren, CSSProperties } from 'preact'
import { createContext } from 'preact'
import { useContext, useEffect, useMemo, useState } from 'preact/hooks'

// Navigation minimale par l'historique du navigateur : le bouton Retour fonctionne,
// et `state` transporte la partie en cours, même après un rechargement.
export interface Location {
  path: string
  search: string
  state: unknown
}
interface Navigation extends Location {
  navigate: (to: string, options?: { state?: unknown; replace?: boolean }) => void
}

const Context = createContext<Navigation | null>(null)

function read(): Location {
  const { pathname, search } = window.location
  return { path: pathname.replace(/\/+$/, '') || '/', search, state: window.history.state }
}

/** Les onglets sont au premier niveau, les autres écrans s'ouvrent par-dessus. */
const depth = (path: string) => (['/', '/themes', '/revision', '/progres', '/plus'].includes(path) ? 0 : 1)
/** Sens de l'animation d'entrée du prochain écran, lu par src/index.css. */
const setDirection = (direction: 'forward' | 'back') => (document.documentElement.dataset.nav = direction)

export function Router({ children }: { children: ComponentChildren }) {
  const [location, setLocation] = useState(read)

  useEffect(() => {
    const onBack = () => {
      setDirection('back')
      setLocation(read())
    }
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  const value = useMemo<Navigation>(() => ({
    ...location,
    navigate(to, { state = null, replace = false } = {}) {
      window.history[replace ? 'replaceState' : 'pushState'](state, '', to)
      const [path = '/', query] = to.split('?')
      if (path !== location.path) setDirection(depth(path) < depth(location.path) ? 'back' : 'forward')
      setLocation({ path, search: query ? `?${query}` : '', state })
      if (path !== location.path) window.scrollTo(0, 0)
    },
  }), [location])

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useNavigation(): Navigation {
  const navigation = useContext(Context)
  if (!navigation) throw new Error('useNavigation doit être utilisé dans <Router>')
  return navigation
}

export function useSearchParams(): URLSearchParams {
  const { search } = useNavigation()
  return useMemo(() => new URLSearchParams(search), [search])
}

interface LinkProps {
  to: string
  state?: unknown
  /** Remplace l'étape en cours : le retour ne repasse pas par elle. */
  replace?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
  'aria-current'?: 'page'
  children: ComponentChildren
}

export function Link({ to, state, replace, ...rest }: LinkProps) {
  const { navigate } = useNavigation()
  return (
    <a
      {...rest}
      href={to}
      onClick={event => {
        // Laisse le navigateur gérer « ouvrir dans un nouvel onglet ».
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(to, { state, replace })
      }}
    />
  )
}

export function Redirect({ to }: { to: string }) {
  const { navigate } = useNavigation()
  useEffect(() => navigate(to, { replace: true }), [])
  return null
}
