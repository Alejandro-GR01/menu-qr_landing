# Issue 11 — QR loading overlay: scan frame + capture + center mask reveal + wiring

> **Tipo:** AFK
> **Spec:** `docs/agents/qr-loading-spec.md`
> **Glossary:** `GLOSSARY.md`

## What to build
Tras el **Lock-in**, aparece un **Scan frame** (contorno SVG del móvil con la misma geometría que `MobileFrame` en `src/components/DeviceMockup.tsx`) con un cuadro rojo centrado que enfoca/escanea el QR; ocurre un **Capture flash** breve y la página real se revela con **Center mask reveal** desde el centro. El **QR loading overlay** se dispara en carga inicial y en cada cambio de ruta y se desmonta al terminar.

## Blocked by
- Issue 10 — CRT scan reveal + lock-in

## Acceptance criteria
- [ ] El **Scan frame** usa la geometría/estilo del móvil de la landing (consistente con `MobileFrame`).
- [ ] El cuadro rojo de enfoque/scan se ve centrado sobre el QR y hace pulso/lock antes del flash.
- [ ] **Capture flash** breve tipo screenshot.
- [ ] **Center mask reveal** descubre la página desde el centro y el overlay se desmonta.
- [ ] El overlay se dispara en carga inicial y en cada cambio de ruta (`/`, `/funcionalidades`, `/contacto`).
- [ ] `prefers-reduced-motion: reduce`: se salta la animación y no bloquea la página.
- [ ] `pnpm lint` pasa.

## Notes
- Sin WebGL. Canvas 2D + CSS.
- No tocar `../menu-qr-app_electron/`.
