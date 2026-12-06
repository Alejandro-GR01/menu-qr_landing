import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Reveal por scroll para secciones (.reveal-section).
 * - Por defecto el contenido es visible (sin JS/no soporte = sin ocultar).
 * - Si JS corre y el usuario no prefiere reduced-motion, agrega
 *   .reveal-ready en <html> y marca .is-visible al entrar al viewport.
 * - `ready` gatea la activación para que no se dispare detrás del overlay.
 */
export function useScrollReveal(ready = true) {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    if (!ready) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    const root = document.documentElement
    root.classList.add('reveal-ready')

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('.reveal-section'),
    )
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
    )

    for (const el of elements) {
      // Si ya está visible (arriba del pliegue), mostrar sin esperar.
      const rect = el.getBoundingClientRect()
      const inView = rect.top < window.innerHeight && rect.bottom > 0
      if (inView) {
        el.classList.add('is-visible')
      } else {
        observer.observe(el)
      }
    }

    return () => observer.disconnect()
  }, [pathname, ready])
}
