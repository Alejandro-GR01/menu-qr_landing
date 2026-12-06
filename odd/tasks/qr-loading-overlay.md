# Feature: qr-loading-overlay

## Objective
Implementar el loading overlay de la landing que construye el QR con reveal CRT y luego revela la página con scan de móvil.

## Problem
La landing no tiene transición/loading visual al entrar o cambiar de página; se quiere una animación de carga rápida y fluida basada en el QR de Menu QR.

## Why
Refuerza identidad de producto (QR) y da una transición pulida entre rutas.

## Scope
- `src/components/QrLoadingOverlay.tsx` (nuevo)
- `src/App.tsx` (montaje por ruta)
- `src/style.css` (keyframes/estilos del overlay)
- Reuso de geometría móvil desde `src/components/DeviceMockup.tsx` (extracción mínima si conviene)
- Spec: `docs/agents/qr-loading-spec.md`
- Issues: `docs/issues/issue10.md`, `docs/issues/issue11.md`

## Constraints
- Sin WebGL (Canvas 2D + CSS).
- No tocar app Electron.
- No build.
- Copy/UI: no texto visible nuevo necesario; mantener estilo landing.
- Respetar `prefers-reduced-motion`.
- Rápido y fluido.

## Checklist
- [x] T1 — Crear overlay con Canvas 2D que parsea el SVG QR y lo revela con scan CRT izq→der/arriba→abajo; CRT leve (scanlines+glow), QR blanco sobre negro; lock-in estático breve. (Issue 10)
- [x] T2 — Agregar secuencia móvil (geometría MobileFrame) + cuadro rojo de enfoque/scan + flash captura + reveal de página desde centro con máscara; desmontar overlay. (Issue 11)
- [x] T3 — Montar overlay en carga inicial y en cada cambio de ruta; respetar reduced-motion (saltar animación). (Issue 11)
- [x] T4 — Verificación: `pnpm lint`; revisión manual de flujo en dev (si disponible) / sanity de código.
- [x] T5 — Ajuste visual: quitar scanlines/glow/CRT visual; dejar solo píxeles blancos del QR sobre overlay negro.
- [x] T6 — Ajuste visual: pantalla del móvil transparente (se ve QR detrás); encuadre naranja (#c25e44) ajustado exactamente al QR; QR más chico en mobile para calzar con cuadro/pantalla.
- [x] T7 — Ajuste visual: QR más pequeño/centrado dentro del móvil (sin desborde en desktop); encuadre solo esquinas naranjas (sin borde completo ni punto central).
- [x] T8 — Misma geometría/módulos del SVG; fondo transparente y módulos en blanco sobre overlay negro (visual invertido, estructura de finders intacta).
- [x] T9 — Flash captura en dorado: píxeles QR, esquinas y acentos/líneas del SVG del teléfono pasan a dorado (`#b8860b` / `var(--color-gold)`) durante `phase === "flash"`.
- [x] T10 — Gatear animaciones de página hasta que termine el loading (fail-open: reduced-motion, error, timeout).
- [x] T11 — Ajuste de tiempos: loading más rápido (build/scan/hold/flash/reveal reducidos).
- [x] T12 — Mostrar loading solo en carga inicial (no en cada cambio de ruta).

## Progress / evidence
- Implementado en `src/components/QrLoadingOverlay.tsx` + wiring en `src/App.tsx` + estilos en `src/style.css`.
- Verificación (orquestador): `pnpm lint` PASS (re-ejecutado tras ajuste menor de reveal).
- Ajuste menor post-delegación: fade de contenido durante mask reveal para que el centro descubra la página limpio.
- Commit: pendiente (worktree tenía cambios previos no relacionados; no se hizo commit automático).
- RDD/review nativo: no ejecutado por estado mixto del worktree y sin commit/candidato limpio.

## Acceptance criteria
- Secuencia 1→5 de la spec funciona en `/`, `/funcionalidades`, `/contacto`.
- QR se forma por scan CRT (no aparece de golpe).
- Móvil consistente con landing y cuadro rojo de scan visible.
- Reveal central descubre la página y overlay se desmonta.
- Con reduced-motion no hay animación/bloqueo.
- `pnpm lint` pasa.

## Checks
- `pnpm lint` (2026-12-05): PASS (`eslint .`, exit 0, sin errores).
- Sanity: rutas montan overlay (`App.tsx` key por `location.key`); `prefers-reduced-motion` desactiva animación (estado inicial `done`, no rAF/fetch de animación).
- T7 (2026-12-05): QR sizing recalculado contra proporciones de pantalla del móvil (72% del área de screen derivada del SVG) para evitar overflow en desktop; frame reducido a 4 esquinas naranjas sin borde completo ni punto central. `pnpm lint` PASS.
- T8 (2026-12-05): Corregido por pedido del usuario: fondo transparente + módulos blancos (#ffffff) con la misma geometría del SVG. Estructura de finders intacta (mismos módulos). Nota: QR invertido puede ser menos confiable para escanear que el original oscuro-sobre-claro. `pnpm lint` PASS.
- T10 (2026-12-05): `QrLoadingOverlay` recibe `onDone` y lo dispara en `phase === "done"` (cubre reduced-motion skip, fin normal y errores de fetch/parse que llaman `finish()`), con timeout fail-open de 4000ms (`MAX_OVERLAY_DURATION`). `App` gatea por ruta con estado derivado `readyKey === location.key` y expone `app-loading`/`app-ready` + `data-loading-ready`. CSS pausa `animate-fade-in-up/fade-in` mientras `app-loading` (solo `prefers-reduced-motion: no-preference`). `useScrollReveal(ready)` no observa/marca hasta estar listo. `pnpm lint` PASS.

## Progress / evidence
- Se creó `src/components/QrLoadingOverlay.tsx`: fetch del SVG del QR, parseo de rectángulos de módulos (se ignora el fondo blanco 512x512), orden CRT por `y` luego `x`, reveal progresivo en Canvas 2D (DPR-aware) con cursor de scan sutil.
- Secuencia implementada: build CRT (~1050ms) → lock-in (220ms) → scan frame + pulso/lock rojo (650ms) → capture flash (140ms) → center mask reveal con máscara radial que abre desde el centro (550ms) → desmonta.
- Scan frame: SVG inline con la misma geometría de `MobileFrame` (viewBox `260 30 280 540`, mismo body/screen/notch/botones), sin screenshot; cuadro rojo centrado con animación de lock.
- `App.tsx` monta el overlay en cada navegación/carga usando `key={location.key}`.
- `DeviceMockup.tsx` no se modificó (no hizo falta extraer constantes; la geometría se replicó en el overlay).
- No se corrió build. No se hizo commit.
- 2026-12-05 (fix): `QR_SRC` apunta a `public/gr-svg.svg`. Parser soporta `<rect>` (x/y/width/height) y fallback `<path>`. Tamaño QR dinámico desde `viewBox` (41x41). Render en blanco sobre canvas transparente. Flash movido a nivel overlay (pantalla completa). `pnpm lint` PASS.
- 2026-12-05 (T9): En `phase === "flash"` el canvas se repinta con módulos dorados (`#b8860b`), las esquinas usan `var(--color-gold)` vía clase `qr-overlay__scan-frame--flash`, y los acentos/líneas del SVG del teléfono (botones, contorno, bisel interno, indicador home) cambian a dorado. Flash blanco full-screen se mantiene intacto. `pnpm lint` PASS.
