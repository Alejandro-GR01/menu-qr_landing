import { ViewsShowcase } from '@/components/ViewsShowcase'
import { GetStarted } from '@/components/GetStarted'
import { Infrastructure } from '@/components/Infrastructure'
import { ContactButton } from '@/components/ContactButton'
import { AmbientGlow } from '@/components/AmbientGlow'
import { VIEWS } from '@/data/views'

export function FeaturesPage() {
  return (
    <>
      <div className="relative overflow-x-clip">
        <AmbientGlow align="top" className="inset-x-0 top-0 h-[700px] sm:h-[740px] md:h-[760px]" />

        {/* Header */}
        <section className="relative pt-32 pb-12 px-4 text-center">
          <div className="relative z-10 max-w-3xl mx-auto" data-reveal="page-header">
            <h1 className="text-[clamp(1.75rem,5vw,3.5rem)] font-bold text-text-primary leading-tight" data-reveal-item>
              Funcionalidades de{' '}
              <span className="text-primary">Menú QR</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-text-secondary" data-reveal-item>
              Todo lo que la app de escritorio pone a tu alcance para administrar tu
              menú digital — sin internet, sin mensualidades.
            </p>
            <div className="mt-8" data-reveal-item>
              <ContactButton large />
            </div>
          </div>
        </section>

        {/* Capa 3 — Primeros pasos */}
        <GetStarted />
      </div>

      {/* Infraestructura — diagrama de la red local */}
      <Infrastructure />

      {/* Áreas funcionales + Showcase */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto" data-reveal="section">
          <div className="text-center mb-10" data-reveal-intro>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
              La app, <span className="text-primary">por dentro</span>
            </h2>
            <p className="mt-3 text-base text-text-secondary max-w-2xl mx-auto">
              Recorre cada área de Menú QR y mira qué puedes hacer desde la app.
            </p>
          </div>
          <ViewsShowcase views={VIEWS} />
        </div>
      </section>

      {/* CTA -> form en /contacto */}
      <section className="pb-24 px-4 text-center">
        <div className="max-w-2xl mx-auto" data-reveal="section">
          <p className="text-text-secondary text-sm sm:text-base mb-6" data-reveal-intro>
            ¿Quieres ver la app en acción? Puedes contactar al desarrollador para una demo.
          </p>
          <div data-reveal-item>
            <ContactButton large />
          </div>
        </div>
      </section>
    </>
  )
}
