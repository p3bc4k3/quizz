import type { ComponentType } from 'preact'
import { Redirect, Router, useNavigation } from './lib/router'
import { FichePage } from './pages/FichePage'
import { GradesPage } from './pages/GradesPage'
import { GuessPage } from './pages/GuessPage'
import { HomePage } from './pages/HomePage'
import { MorePage } from './pages/MorePage'
import { ProgressPage } from './pages/ProgressPage'
import { QuizPage } from './pages/QuizPage'
import { ResultPage } from './pages/ResultPage'
import { RevisionPage } from './pages/RevisionPage'
import { SetupPage } from './pages/SetupPage'
import { ThemesPage } from './pages/ThemesPage'
import { Tabs } from './ui/Layout'

// Une nouvelle adresse doit aussi être ajoutée à `staticRoutes` dans vite.config.ts.
const PAGES: Record<string, ComponentType> = {
  '/': HomePage,
  '/themes': ThemesPage,
  '/partie': SetupPage,
  '/grades': GradesPage,
  '/quiz': QuizPage,
  '/result': ResultPage,
  '/devine': GuessPage,
  '/revision': RevisionPage,
  '/fiche': FichePage,
  '/progres': ProgressPage,
  '/plus': MorePage,
}

function CurrentPage() {
  const { path } = useNavigation()
  const Page = PAGES[path]
  return Page ? <Page /> : <Redirect to="/" />
}

export default function App() {
  return (
    <Router>
      <CurrentPage />
      <Tabs />
    </Router>
  )
}
