import { useState } from 'react'
import { Routes, Route, Outlet } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ScrollToTop } from '@/components/ScrollToTop'
import { HomePage } from '@/pages/HomePage'
import { FeaturesPage } from '@/pages/FeaturesPage'
import { ContactPage } from '@/pages/ContactPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { QrLoadingOverlay } from '@/components/QrLoadingOverlay'
import { useScrollReveal } from '@/hooks/useScrollReveal'

function SiteLayout({ ready }: { ready: boolean }) {
  useScrollReveal(ready)
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

function App() {
  const [introDone, setIntroDone] = useState(false)

  return (
    <div
      className={`min-h-screen bg-bg-primary font-sans ${introDone ? 'app-ready' : 'app-loading'}`}
      data-loading-ready={introDone ? 'true' : 'false'}
    >
      {!introDone && <QrLoadingOverlay onDone={() => setIntroDone(true)} />}
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout ready={introDone} />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/funcionalidades" element={<FeaturesPage />} />
          <Route path="/contacto" element={<ContactPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
