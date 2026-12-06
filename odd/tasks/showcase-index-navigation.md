# Feature: showcase-index-navigation

## Objective
Reestructurar el showcase de funcionalidades a índice + detalle con navegación continua entre grupos y controles fijos.

## Problem
La navegación actual obliga a subir/bajar y pierde continuidad entre grupos.

## Why
Mejorar UX/accesibilidad del showcase manteniendo contexto de grupo e ítem.

## Scope
- Layout índice+detalle (desktop sticky lateral, mobile compacto).
- Navegación continua entre grupos.
- Controles fijos y transición direccional.
- Sin cambios de datos/copy.

## Constraints
- No tocar copy visual salvo etiquetas de contexto necesarias.
- Sin build.
- No commit salvo pedido.
- Respetar reduced-motion.

## Acceptance criteria
- Selección por índice funciona.
- Prev/Next cruza grupos en bordes.
- Controles estáticos fuera del contenido animado.
- `pnpm lint` pasa.

## Tasks
- [x] T1 — Implementar layout índice+detalle y controles fijos (issue 13).
- [x] T2 — Implementar navegación continua entre grupos y transición direccional (issue 14) + verificar lint.

## Verification
- `pnpm lint`
- Revisión estática desktop/mobile.

## Progress / evidence
- T1: `ViewsShowcase` reestructurado a grid índice+detalle. Desktop sidebar sticky con grupos/ítems; mobile chips + lista compacta. Controles fijos fuera del contenedor animado. Indicador `Grupo · n/m`.
- T2: navegación continua por índice plano (`goToFlat`) cruzando grupos en bordes; transición direccional `slide-in-left/right`.
- Verificación: `pnpm lint` PASS.

## Next step
Ninguno pendiente para esta tanda.
