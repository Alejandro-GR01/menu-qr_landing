# Feature: gsap-scroll-animations

## Objective
Migrar las animaciones de entrada/reveal a GSAP para tener entradas por sección con ScrollTrigger y stagger sutil en elementos internos (cards, listas, pasos), manteniendo motion sutil y accesible.

## Problem
Las animaciones actuales mezclan clases CSS (`animate-fade-in-up`) y un reveal por IntersectionObserver (`.reveal-section`). Se quiere un sistema unificado con GSAP + ScrollTrigger, con mejor control de stagger por sección.

## Why
Más control y consistencia para animaciones de entrada por scroll y stagger entre componentes, siguiendo buenas prácticas de GSAP.

## Scope
- Agregar `gsap` y usar ScrollTrigger.
- Reemplazar reveal/entradas de secciones y hero/headers por animaciones GSAP.
- Stagger sutil en listas/cards/steps/items.
- Respetar `prefers-reduced-motion` y el gate `ready` del loading inicial.
- Mantener animaciones funcionales existentes (spinner, menú mobile, overlay QR).

## Constraints
- No tocar copy visual.
- Sin build.
- No commit salvo pedido.
- No romper gate de loading inicial.
- Español neutro en copy (no aplica cambios de copy).

## Acceptance criteria
- Cada sección relevante anima su entrada al entrar al viewport (ScrollTrigger).
- Elementos internos (li/cards/steps/badges/rows donde aplique) tienen stagger sutil.
- Hero/headers animan al estar listos (tras loading gate).
- `prefers-reduced-motion`: sin animaciones motion.
- `pnpm lint` pasa.

## Tasks
- [x] T1 — Crear hook/utilidad de animación con `gsap.context()` + ScrollTrigger + `gsap.matchMedia()` + soporte `ready`.
- [x] T2 — Migrar hero, headers y secciones/páginas a entradas GSAP + stagger sutil; limpiar sistema anterior.
- [x] T3 — Verificar lint y registrar evidencia.

## Verification
- `pnpm lint` (2026-05-13): PASS (exit 0, sin errores).

## Progress / evidence
- Se creó `src/hooks/useGsapReveal.ts` con registro único de ScrollTrigger, `gsap.context()` + `gsap.matchMedia()` para reduced-motion, y gate `ready`.
- Se migró `src/App.tsx` para usar `useGsapReveal(ready)` y se eliminó `src/hooks/useScrollReveal.ts`.
- Se agregaron atributos `data-reveal` / `data-reveal-intro` / `data-reveal-item` en hero, headers de páginas, secciones y elementos internos (features, pasos, KPIs, cards, badges, filas/píldoras de comparación, FAQ, showcase, CTAs).
- Hero mantiene tilt 3D intacto; la entrada del ícono usa solo fade (sin transform GSAP) para no interferir con el tilt.
- Se limpió CSS viejo de reveal/delays (`animate-fade-in-up`, delays, `.reveal-ready/.reveal-section`, pausa por `.app-loading`). Se conservaron `animate-fade-in`/`animate-fade-out` por uso funcional en navbar/showcase.
- Lint: `pnpm lint` OK.

## Next step
Ninguno. Pendiente validación visual manual opcional en navegador.
