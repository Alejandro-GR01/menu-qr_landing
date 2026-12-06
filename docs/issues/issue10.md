# Issue 10 — QR loading overlay: CRT scan reveal + lock-in

> **Tipo:** AFK
> **Spec:** `docs/agents/qr-loading-spec.md`
> **Glossary:** `GLOSSARY.md`

## What to build
Un **QR loading overlay** negro cubre la página y construye el QR de Menu QR en Canvas 2D con **CRT scan reveal** (módulos blancos, scan izquierda→derecha, arriba→abajo, scanlines/glow leve). Al terminar, el QR queda en **Lock-in** estático breve.

## Blocked by
- None (can start immediately)

## Acceptance criteria
- [ ] El overlay renderiza a pantalla completa (`fixed inset-0`) sobre la landing.
- [ ] El QR se parsea desde `public/animqr-alejandro-gr01-github-io-menu-qr.svg` (sin modificar el asset).
- [ ] El reveal es módulo por módulo en orden CRT (izq→der, arriba→abajo), no aparece de golpe.
- [ ] Estilo CRT leve: fondo negro, módulos blancos, scanlines + glow leve, legible.
- [ ] Termina en **Lock-in** estático breve (QR completo visible).
- [ ] Se ve nítido en mobile y desktop.
- [ ] `pnpm lint` pasa.

## Notes
- Sin WebGL. Canvas 2D + CSS.
- No tocar `../menu-qr-app_electron/`.
