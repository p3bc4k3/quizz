import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { GradesPage } from './pages/GradesPage'
import { HomePage } from './pages/HomePage'
import { MorePage } from './pages/MorePage'
import { QuizPage } from './pages/QuizPage'
import { ResultPage } from './pages/ResultPage'
import { RevisionPage } from './pages/RevisionPage'
import { SetupPage } from './pages/SetupPage'
import { ThemesPage } from './pages/ThemesPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0) // sans « return » : les Chrome récents renvoient une promesse
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/"         element={<HomePage />} />
        <Route path="/themes"   element={<ThemesPage />} />
        <Route path="/partie"   element={<SetupPage />} />
        <Route path="/grades"   element={<GradesPage />} />
        <Route path="/quiz"     element={<QuizPage />} />
        <Route path="/result"   element={<ResultPage />} />
        <Route path="/revision" element={<RevisionPage />} />
        <Route path="/plus"     element={<MorePage />} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
