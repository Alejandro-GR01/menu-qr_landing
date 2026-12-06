import { ContactButton } from "@/components/ContactButton";
import { LaptopFrame, MobileFrame } from "@/components/DeviceMockup";
import { AmbientGlow } from "@/components/AmbientGlow";
import { AvifImg } from "@/lib/imageUtils";
import { ArrowDown, QrCode } from "lucide-react";
import { useRef, type MouseEvent } from "react";

export function Hero() {
  const baseUrl = import.meta.env.BASE_URL;
  const iconRef = useRef<HTMLDivElement>(null);

  const canTilt = () => {
    if (typeof window === "undefined") return false;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return finePointer && !reduceMotion;
  };

  const handleIconMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = iconRef.current;
    if (!el || !canTilt()) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0..1
    const y = (e.clientY - rect.top) / rect.height; // 0..1
    const rotateY = (x - 0.5) * 28; // derecha levanta, izquierda hunde
    const rotateX = (0.5 - y) * 28; // arriba hunde, abajo levanta
    el.style.transition = "transform 120ms ease-out";
    el.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleIconLeave = () => {
    const el = iconRef.current;
    if (!el) return;
    el.style.transition = "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "perspective(600px) rotateX(0deg) rotateY(0deg)";
  };

  const handleIconEnter = () => {
    const el = iconRef.current;
    if (!el || !canTilt()) return;
    el.style.transition = "transform 120ms ease-out";
  };

  return (
    <section className="min-h-dvh flex flex-col items-center justify-center px-4 pt-24 pb-12 md:pb-16 relative overflow-hidden">
      {/* Background layers - centrado perfecto */}
      <AmbientGlow />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto" data-reveal="hero">
        {/* App icon — LCP candidate, eager */}
        <div
          ref={iconRef}
          onMouseMove={handleIconMove}
          onMouseLeave={handleIconLeave}
          onMouseEnter={handleIconEnter}
          className="mb-6 md:mb-8 [transform-style:preserve-3d] will-change-transform"
          style={{ transform: "perspective(600px) rotateX(0deg) rotateY(0deg)" }}
          data-reveal-item="fade"
        >
          <AvifImg
            src={`${import.meta.env.BASE_URL}icon.png`}
            alt="Menú QR"
            className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-2xl select-none block"
            loading="eager"
          />
        </div>

        {/* Headline */}
        <h1 className="text-[clamp(1.75rem,5vw,3.5rem)] font-bold text-text-primary leading-tight" data-reveal-item>
          Tu menú digital,
          <br />
          <span className="text-primary">siempre disponible</span>
        </h1>

        {/* Subheadline */}
        <p className="mt-4 md:mt-6 text-base sm:text-lg md:text-xl text-text-secondary max-w-2xl" data-reveal-item>
          Sin internet, sin demoras, sin mensualidades. Una app de escritorio
          que convierte tu menú en un QR — accesible desde cualquier celular en
          la red WiFi de tu negocio.
        </p>

        {/* CTA */}
        <div className="mt-8 md:mt-10" data-reveal-item>
          <ContactButton large />
        </div>

        {/* Secondary CTA */}
        <p className="mt-3 md:mt-4 text-xs sm:text-sm text-text-secondary" data-reveal-item>
          Pago único · Sin registros · Listo en minutos
        </p>
      </div>

      {/* Device mockups */}
      <div className="relative z-10 mt-12 md:mt-16 w-full max-w-5xl" data-reveal="hero">
        <div className="grid grid-cols-1 grid-rows-5 md:grid-cols-5 md:grid-rows-1 items-center justify-center gap-6 md:gap-4 lg:gap-8">
          {/* Laptop — menú público desktop */}
          <div className="row-span-2 md:row-span-1 md:col-span-2 w-full mx-auto max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg" data-reveal-item>
            <LaptopFrame
              src={`${baseUrl}views/menu-public-desktop.png`}
              alt="Menú digital en PC"
            />
            <p className="text-center text-text-secondary text-xs sm:text-sm mt-3">
              Menú público desde cualquier PC
            </p>
          </div>

          {/* QR connector */}
          <div className="flex flex-col items-center gap-2 shrink-0" data-reveal-item="fade">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
              <QrCode className="w-6 h-6 sm:w-7 sm:h-7 text-primary-text" />
            </div>
            <span className="text-primary-text text-[10px] sm:text-xs font-semibold tracking-[0.15em] uppercase">
              QR
            </span>
            <div className="hidden md:block w-px h-8 bg-gradient-to-b from-primary/40 to-transparent" />
            <div className="md:hidden h-px w-8 bg-gradient-to-r from-primary/40 to-transparent" />
          </div>

          {/* Mobile — menú público mobile — eager: above the fold */}
          <div className="mx-auto row-span-2 md:row-span-1 md:col-span-2 w-full max-w-[90px] sm:max-w-[120px] md:max-w-[150px]" data-reveal-item>
            <MobileFrame
              src={`${baseUrl}views/menu-public-mobile.png`}
              alt="Menú digital en celular"
            />
            <p className="text-center text-text-secondary text-xs sm:text-sm mt-3">
              Escaneas el QR al instante
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="mt-8 md:mt-12 flex justify-center" data-reveal-item="fade">
          <a
            href="#features"
            className="text-text-secondary hover:text-text-primary transition-colors animate-bounce"
            aria-label="Scroll para ver características"
          >
            <ArrowDown className="w-5 h-5 md:w-6 md:h-6" />
          </a>
        </div>
      </div>
    </section>
  );
}
