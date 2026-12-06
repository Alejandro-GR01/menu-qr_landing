import { GET_STARTED_STEPS } from '@/data/views';

export function GetStarted() {
  return (
    <section className="py-12 px-4">
      <div className="max-w-6xl mx-auto" data-reveal="section">
        <div className="text-center mb-10" data-reveal-intro>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
            Arrancas en <span className="text-primary">5 pasos</span>
          </h2>
          <p className="mt-3 text-base text-text-secondary max-w-2xl mx-auto">
            De la PC apagada a tu menú viviendo en los celulares de tus clientes
            — en menos tiempo del que piensas.
          </p>
        </div>

        {/* Lista numerada — horizontal en desktop, vertical en mobile */}
        <ol className="grid gap-4 md:grid-cols-5 relative">
          {GET_STARTED_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="relative bg-bg-surface border border-border rounded-2xl p-6 text-center"
                data-reveal-item
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary-text">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-text-primary font-semibold mb-2">
                  {step.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
