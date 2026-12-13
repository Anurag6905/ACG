import { HashRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ButtonLink, Container } from './components/ui'
import { StoreProvider } from './lib/store'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import Onboarding from './pages/Onboarding'
import SectionPage from './pages/SectionPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function NotFound() {
  return (
    <Container className="py-24">
      <h1 className="mb-3 text-3xl font-bold">Page not found</h1>
      <ButtonLink to="/">Back to home</ButtonLink>
    </Container>
  )
}

// HashRouter works on any static host. The single-file preview build uses MemoryRouter
// because the preview frame does not pass #/paths through.
const Router = import.meta.env.MODE === 'single' ? MemoryRouter : HashRouter

// For production SEO, switch to BrowserRouter with server rendering (see README).
export default function App() {
  return (
    <StoreProvider>
      <Router>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col">
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/get-started" element={<Onboarding />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/:section" element={<SectionPage />} />
              <Route path="/:section/:item" element={<SectionPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </StoreProvider>
  )
}
