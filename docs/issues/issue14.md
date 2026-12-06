# Issue 14 — Showcase: navegación continua entre grupos + transición direccional

> **Tipo:** UX / Frontend
> **Status:** ready-for-agent
> **Parent:** Issue 12

## What to build
Navegación continua del showcase: al avanzar desde el último ítem de un grupo se abre el primer ítem del grupo siguiente, y al retroceder desde el primero se abre el último del grupo anterior. El cambio de ítem usa una transición direccional corta (izquierda/derecha) con controles estáticos y respeto por reduced-motion.

## Acceptance criteria
- [ ] “Siguiente” en el último ítem de un grupo abre el primer ítem del siguiente grupo.
- [ ] “Anterior” en el primer ítem de un grupo abre el último ítem del grupo anterior.
- [ ] El indicador de contexto se actualiza correctamente al cruzar grupos.
- [ ] La transición es direccional según la navegación y sutil/rápida.
- [ ] Con `prefers-reduced-motion: reduce` no hay animación de movimiento.
- [ ] Controles permanecen fijos durante la transición.
- [ ] `pnpm lint` pasa.

## Blocked by
- Issue 13 — Showcase: layout índice + detalle con controles fijos
