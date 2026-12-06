import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import { AmbientGlow } from '@/components/AmbientGlow'

export function NotFoundPage() {
  return (
    <section className="relative overflow-hidden min-h-dvh flex items-center justify-center px-4">
      <AmbientGlow />
      <div className="relative z-10 text-center max-w-xl mx-auto" data-reveal="page-header">
        <div data-reveal-item>
          <MapPinOff className="w-12 h-12 text-text-secondary/40 mx-auto mb-6" aria-hidden="true" />
        </div>

        <h1 className="text-7xl sm:text-8xl font-bold text-primary" data-reveal-item>
          404
        </h1>

        <p className="mt-4 text-2xl sm:text-3xl font-semibold text-text-primary" data-reveal-item>
          Esta página no existe
        </p>

        <p className="mt-4 text-text-secondary text-lg" data-reveal-item>
          La ruta que buscas no se encuentra en esta red local. Puede que la
          página haya sido movida o que no exista.
        </p>

        <span className="inline-block mt-6 font-mono text-sm text-text-secondary/60" data-reveal-item="fade">
          404 &mdash; Not Found
        </span>

        <div className="mt-10" data-reveal-item>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 font-semibold rounded-xl bg-primary-solid text-white px-6 py-3 text-base hover:bg-primary-solid-hover transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  )
}
