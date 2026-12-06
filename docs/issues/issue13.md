# Issue 13 — Showcase: layout índice + detalle con controles fijos

> **Tipo:** UX / Frontend
> **Status:** ready-for-agent
> **Parent:** Issue 12

## What to build
Un showcase de funcionalidades con índice visible y panel de detalle para que el usuario pueda explorar grupos e ítems sin subir y bajar. Desktop muestra índice lateral sticky (grupos + ítems) y preview/ficha a la derecha. Mobile muestra selector de grupo y lista compacta de ítems del grupo activo sobre el preview/ficha. Los controles de navegación (anterior/siguiente y indicador de posición) quedan fijos fuera del contenido animado.

## Acceptance criteria
- [ ] Desktop: índice lateral sticky con grupos e ítems seleccionables y panel de detalle a la derecha.
- [ ] Mobile: selector de grupo + lista compacta de ítems del grupo activo sobre el preview/ficha.
- [ ] Al seleccionar un ítem desde el índice, cambia el preview/ficha correspondiente.
- [ ] Se muestra indicador de contexto del ítem activo (grupo y posición, ej. `Dueño · 2/5`).
- [ ] Flechas/puntos quedan fijos y no se desplazan con la transición del contenido.
- [ ] Estados seleccionados y controles tienen semántica/labels accesibles.
- [ ] `pnpm lint` pasa.

## Blocked by
- None (can start immediately)
