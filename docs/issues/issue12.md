# Issue 12 — Showcase de funcionalidades: índice navegable + navegación continua

> **Tipo:** UX / Frontend
> **Estado:** Spec

## Problem Statement

La vista de funcionalidades muestra grupos (personas/áreas) e ítems dentro de cada grupo, pero la navegación obliga al usuario a subir y bajar: los chips de grupo están arriba, los controles de ítems quedan abajo y el contenido cambia en el medio. Además, al llegar al final de un grupo no hay continuidad hacia el siguiente, y las flechas se mueven con la animación del contenido.

## Solution

Reestructurar el showcase en un modelo de índice + detalle: el usuario ve y selecciona grupos/ítems desde un índice estable, navega el contenido con controles fijos y puede avanzar de forma continua entre grupos sin perder contexto.

## User Stories

1. As a visitor, I want to see all functionality groups and their items in one place, so that I can understand what the product offers without scrolling up and down.
2. As a visitor, I want to select a group and immediately see its items, so that I can explore by role/use case.
3. As a visitor, I want to select an item from the index, so that I can jump directly to the functionality I care about.
4. As a visitor, I want previous/next controls to stay in a fixed position, so that navigation does not feel jumpy.
5. As a visitor, I want next on the last item of a group to open the first item of the next group, so that I can browse continuously.
6. As a visitor, I want previous on the first item of a group to open the last item of the previous group, so that backward navigation is also continuous.
7. As a visitor, I want a clear context indicator (group and item position), so that group jumps are understandable.
8. As a mobile visitor, I want a compact group/item index above the preview, so that I can switch content without long scrolls.
9. As a desktop visitor, I want a sticky side index, so that I can switch groups/items while keeping the preview visible.
10. As a keyboard/screen-reader user, I want controls and selected states to be semantic and labeled, so that I can navigate the showcase accessibly.
11. As a visitor, I want content transitions to indicate direction, so that next/previous feels natural.
12. As a visitor, I want the animation to be subtle and fast, so that it does not delay reading.

## Implementation Decisions

- Use the existing `ViewsShowcase` as the single seam for this feature.
- Keep existing `VIEWS` and `AREAS` data model unchanged; the feature is a UI/interaction restructure.
- Desktop layout: two columns. Left: sticky index (groups and items). Right: preview and detail panel.
- Mobile layout: group selector plus compact item list for the active group above the preview/detail.
- Navigation controls (previous/next and position indicator/dots) are rendered outside the animated content container so they remain static.
- Navigation is continuous across groups: last item -> first item of next group; first item -> last item of previous group.
- The active context indicator shows current group and position (for example `Dueño · 2/5`).
- Item changes use a short directional slide transition (forward/right, backward/left). Animation remains subtle and respects reduced-motion preferences.
- The CTA inside the showcase detail is removed because the page already provides a CTA below the section.

## Testing Decisions

- Good tests for this feature validate external behavior: visible selected state, content changes on navigation, group jumps at boundaries, and stable controls.
- Manual verification is acceptable in this repo (no automated UI test harness configured): verify desktop and mobile layouts, keyboard focus/labels, reduced-motion behavior, and cross-group navigation.
- Prior art: existing manual lint/visual verification flow used for landing UI changes.

## Out of Scope

- Changing product copy/content of functionalities.
- Adding new functionality groups or views.
- Backend/API changes.
- Reworking unrelated landing sections.

## Further Notes

- The design direction was validated through grill-with-docs: model A (index + detail), mobile compact index, continuous cross-group navigation, static controls, directional slide.
