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
import { useGsapReveal } from '@/hooks/useGsapReveal'

function SiteLayout({ ready }: { ready: boolean }) {
  useGsapReveal(ready)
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
  const [contentReady, setContentReady] = useState(false)
  const [overlayMounted, setOverlayMounted] = useState(true)

  return (
    <div
      className={`min-h-screen bg-bg-primary font-sans ${contentReady ? 'app-ready' : 'app-loading'}`}
      data-loading-ready={contentReady ? 'true' : 'false'}
    >
      {overlayMounted && (
        <QrLoadingOverlay
          onReady={() => setContentReady(true)}
          onDone={() => {
            setContentReady(true)
            setOverlayMounted(false)
          }}
        />
      )}
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout ready={contentReady} />}>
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
