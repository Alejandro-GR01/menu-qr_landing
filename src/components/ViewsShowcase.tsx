import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Monitor } from 'lucide-react';
import { LaptopFrame, MobileFrame } from '@/components/DeviceMockup';
import { AREAS } from '@/data/views';
import type { ViewEntry } from '@/types';

interface ViewsShowcaseProps {
  views: ViewEntry[];
}

function toPng(src: string): string {
  return src.replace(/\.avif$/i, '.png');
}

function useViewImagesPresent(desktopSrc: string, mobileSrc: string): boolean {
  const desktopPng = toPng(desktopSrc);
  const mobilePng = toPng(mobileSrc);
  const [present, setPresent] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const results = await Promise.all(
        [desktopPng, mobilePng].map(
          (url) =>
            new Promise<boolean>((resolve) => {
              const img = new Image();
              img.onload = () => resolve(true);
              img.onerror = () => resolve(false);
              if (url) img.src = url;
              else resolve(false);
            }),
        ),
      );
      if (!cancelled) setPresent(results.every(Boolean));
    };
    void check();
    return () => {
      cancelled = true;
    };
  }, [desktopPng, mobilePng]);

  return present;
}

function MockupPlaceholder({ alt }: { alt: string }) {
  return (
    <div
      role="img"
      aria-label={`${alt} — imagen en preparación`}
      className="w-full aspect-[4/3] rounded-2xl border border-dashed border-border bg-bg-surface flex flex-col items-center justify-center gap-3 text-text-secondary"
    >
      <Monitor className="w-10 h-10" aria-hidden="true" />
      <span className="text-sm px-6 text-center">Imagen en preparación</span>
    </div>
  );
}

export function ViewsShowcase({ views }: ViewsShowcaseProps) {
  const [activePersonaId, setActivePersonaId] = useState(AREAS[0]?.id ?? 'dueno');
  const [activeViewId, setActiveViewId] = useState('');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [openAreaId, setOpenAreaId] = useState<string>(AREAS[0]?.id ?? 'dueno');
  const [navTick, setNavTick] = useState(0);
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);

  const activePersona = useMemo(
    () => AREAS.find((a) => a.id === activePersonaId) ?? AREAS[0],
    [activePersonaId],
  );

  const personaViews = useMemo(
    () => views.filter((v) => v && v.area === activePersona?.id),
    [views, activePersona],
  );

  const activeView = useMemo(
    () => personaViews.find((v) => v.id === activeViewId) ?? personaViews[0],
    [personaViews, activeViewId],
  );

  const activeIndex = useMemo(
    () => personaViews.findIndex((v) => v.id === activeView?.id),
    [personaViews, activeView],
  );

  const flatViews = useMemo(
    () =>
      AREAS.flatMap((area) =>
        views.filter((v) => v && v.area === area.id).map((view) => ({ area, view })),
      ),
    [views],
  );

  const flatIndex = useMemo(
    () => flatViews.findIndex((entry) => entry.view.id === activeView?.id),
    [flatViews, activeView],
  );

  const imagesPresent = useViewImagesPresent(
    activeView?.desktopSrc ?? '',
    activeView?.mobileSrc ?? '',
  );

  function selectView(areaId: string, viewId: string, nextDirection: 1 | -1 = 1) {
    setDirection(nextDirection);
    setActivePersonaId(areaId);
    setActiveViewId(viewId);
    setOpenAreaId(areaId);
    setNavTick((t) => t + 1);
  }

  function goToFlat(index: number) {
    if (flatViews.length === 0) return;
    const total = flatViews.length;
    const wrapped = ((index % total) + total) % total;
    const forward = index > flatIndex || (flatIndex === total - 1 && wrapped === 0);
    const backward = index < flatIndex || (flatIndex === 0 && wrapped === total - 1);
    const nextDirection = forward ? 1 : backward ? -1 : 1;
    setDirection(nextDirection);
    setNavTick((t) => t + 1);
    const entry = flatViews[wrapped];
    setActivePersonaId(entry.area.id);
    setActiveViewId(entry.view.id);
    setOpenAreaId(entry.area.id);
  }

  return (
    <div className="w-full grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
      {/* Index */}
      <aside className="sticky top-20 lg:top-24 z-30 self-start w-max lg:w-auto" data-reveal-intro>
        <div className="relative">
          {/* Mobile toggle */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileIndexOpen((v) => !v)}
              aria-expanded={mobileIndexOpen}
              aria-controls="mobile-func-index"
              className="inline-flex items-center gap-2 rounded-2xl border border-border bg-bg-surface/95 backdrop-blur-sm px-3 py-3 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.6)] text-text-primary"
            >
              {(() => {
                const ActiveIcon = activePersona?.icon;
                return ActiveIcon ? <ActiveIcon className="w-4 h-4 text-primary-text" aria-hidden="true" /> : null;
              })()}
              <ChevronRight className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${mobileIndexOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
            </button>

            <div
              id="mobile-func-index"
              className={`${mobileIndexOpen ? 'block' : 'hidden'} absolute left-0 top-full mt-2 w-max max-w-[calc(100vw-1.5rem)] rounded-2xl border border-border bg-bg-surface/95 backdrop-blur-sm p-3 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.6)]`}
            >
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-text-secondary/80 mb-3 px-1">
                Funcionalidades
              </p>
              <nav aria-label="Índice de funcionalidades mobile" className="space-y-2">
                {AREAS.map((area) => {
                  const Icon = area.icon;
                  const areaViews = views.filter((v) => v && v.area === area.id);
                  const isAreaActive = area.id === activePersona?.id;
                  const isOpen = openAreaId === area.id;
                  return (
                    <div key={area.id} className="rounded-xl border border-border/80 bg-bg-primary/20">
                      <button
                        type="button"
                        onClick={() => setOpenAreaId((prev) => (prev === area.id ? '' : area.id))}
                        aria-expanded={isOpen}
                        aria-controls={`area-panel-mobile-${area.id}`}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${
                          isAreaActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${isAreaActive ? 'text-primary-text' : 'text-text-secondary'}`} aria-hidden="true" />
                          {area.title}
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <div
                        id={`area-panel-mobile-${area.id}`}
                        className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                      >
                        <div className="overflow-hidden">
                          <ul className="px-2 pb-2 pt-1 space-y-1">
                            {areaViews.map((view) => {
                              const isActive = view.id === activeView?.id;
                              return (
                                <li key={view.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const current = flatIndex;
                                      const next = flatViews.findIndex((e) => e.view.id === view.id);
                                      selectView(area.id, view.id, next >= current ? 1 : -1);
                                      setMobileIndexOpen(false);
                                    }}
                                    aria-current={isActive ? 'true' : undefined}
                                    className={`group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-left transition-colors ${
                                      isActive
                                        ? 'bg-primary/10 text-primary-text'
                                        : 'text-text-secondary hover:bg-white/[0.03] hover:text-text-primary'
                                    }`}
                                  >
                                    <span
                                      className={`h-4 w-px rounded-full transition-colors ${
                                        isActive ? 'bg-primary' : 'bg-border group-hover:bg-primary/40'
                                      }`}
                                      aria-hidden="true"
                                    />
                                    <span className="whitespace-nowrap">{view.title}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Desktop sidebar */}
          <div className="hidden lg:block w-full rounded-2xl border border-border bg-bg-surface/95 backdrop-blur-sm p-4 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.6)]">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-text-secondary/80 mb-3 px-1">
              Funcionalidades
            </p>
            <nav aria-label="Índice de funcionalidades" className="space-y-2">
              {AREAS.map((area) => {
                const Icon = area.icon;
                const areaViews = views.filter((v) => v && v.area === area.id);
                const isAreaActive = area.id === activePersona?.id;
                const isOpen = openAreaId === area.id;
                return (
                  <div key={area.id} className="rounded-xl border border-border/80 bg-bg-primary/20">
                    <button
                      type="button"
                      onClick={() => setOpenAreaId((prev) => (prev === area.id ? '' : area.id))}
                      aria-expanded={isOpen}
                      aria-controls={`area-panel-${area.id}`}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${
                        isAreaActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${isAreaActive ? 'text-primary-text' : 'text-text-secondary'}`} aria-hidden="true" />
                        {area.title}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      id={`area-panel-${area.id}`}
                      className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <ul className="px-2 pb-2 pt-1 space-y-1">
                          {areaViews.map((view) => {
                            const isActive = view.id === activeView?.id;
                            return (
                              <li key={view.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const current = flatIndex;
                                    const next = flatViews.findIndex((e) => e.view.id === view.id);
                                    selectView(area.id, view.id, next >= current ? 1 : -1);
                                  }}
                                  aria-current={isActive ? 'true' : undefined}
                                  className={`group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-left transition-colors ${
                                    isActive
                                      ? 'bg-primary/10 text-primary-text'
                                      : 'text-text-secondary hover:bg-white/[0.03] hover:text-text-primary'
                                  }`}
                                >
                                  <span
                                    className={`h-4 w-px rounded-full transition-colors ${
                                      isActive ? 'bg-primary' : 'bg-border group-hover:bg-primary/40'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="whitespace-nowrap">{view.title}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* Detail */}
      <div className="min-w-0 lg:col-start-2" data-reveal-item>
        {activeView && (
          <>
            <div
              key={`${activePersona?.id}-${activeView.id}`}
              className={direction === 1 ? 'animate-slide-in-right' : 'animate-slide-in-left'}
            >
              <div className="relative">
                {imagesPresent ? (
                  <>
                    <LaptopFrame
                      src={activeView.desktopSrc}
                      alt={`${activeView.title} en PC`}
                    />
                    <div className="absolute -right-2 -bottom-4 w-[42%] sm:w-[40%] sm:-right-3 sm:-bottom-5 md:w-[30%] md:-right-4 md:-bottom-8 lg:w-[26%] lg:-right-8 lg:-bottom-10 z-10">
                      <MobileFrame
                        src={activeView.mobileSrc}
                        alt={`${activeView.title} en celular`}
                      />
                    </div>
                  </>
                ) : (
                  <MockupPlaceholder alt={activeView.title} />
                )}
              </div>

              <div className="mt-12 md:mt-10 max-w-3xl mx-auto text-center">
                <p className="text-xs font-semibold tracking-widest uppercase text-primary/80">
                  {activePersona?.title} · {Math.max(activeIndex, 0) + 1}/{personaViews.length}
                </p>
                <h3 className="mt-2 text-2xl sm:text-3xl font-semibold text-text-primary">
                  {activeView.title}
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  {activeView.description}
                </p>

                <ul className="mt-5 flex flex-col items-center gap-2">
                  {activeView.highlights?.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-text-secondary text-left"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Static controls */}
            <div className="mt-8 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => goToFlat(flatIndex - 1)}
                aria-label="Vista anterior"
                className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-bg-surface text-text-secondary hover:text-text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="w-[72px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]" aria-hidden="true">
                <div
                  key={navTick}
                  className={`flex items-center justify-center gap-2 ${direction === 1 ? 'animate-dots-next' : 'animate-dots-prev'}`}
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/60" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/80" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/80" />
                  <span className="h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_2px_rgba(245,158,11,0.12)]" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/80" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/80" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border/60" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToFlat(flatIndex + 1)}
                aria-label="Vista siguiente"
                className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-bg-surface text-text-secondary hover:text-text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
