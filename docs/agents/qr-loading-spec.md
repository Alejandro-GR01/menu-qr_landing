# QR Loading Overlay — Spec (v1)

Estado: definido por conversación (2026-12-05), pendiente de implementación.

## Objetivo

Mostrar un loading overlay al entrar/cambiar de página en la landing. La animación construye el QR de Menu QR con estética CRT y luego revela la página real con un "scan" desde un contorno de móvil.

## Decisiones confirmadas

- **Q1 (alcance):** overlay de loading en **cada página** (carga inicial + navegación entre rutas).
- **Q2 (reveal QR):** scan CRT línea por línea, izquierda→derecha, arriba→abajo.
- **Q3 (estilo CRT):** leve (scanlines + leve glow), fondo negro, módulos blancos.
- **Q4 (tecnología):** Canvas 2D para el reveal del QR + CSS para overlay/scanlines/glow. Sin WebGL.
- **Q5 (final QR):** queda estático (breve lock-in sutil) antes de la secuencia de scan.
- **Móvil:** usar el dibujo de móvil ya usado en la landing (`MobileFrame` / misma geometría SVG de `src/components/DeviceMockup.tsx`, viewBox `260 30 280 540`).
- **Ritmo:** rápido pero fluido (sensación de loading, no demo larga).

## Fuente del QR

- Asset: `public/animqr-alejandro-gr01-github-io-menu-qr.svg`
- Formato: SVG 512×512, fondo blanco, módulos oscuros `#0a1f44` como rectángulos (grilla ~12.49px, 447 módulos).
- Uso: parsear módulos del SVG (o mapa equivalente) y dibujarlos en Canvas 2D como píxeles blancos sobre fondo negro.

## Secuencia (1→5)

1. **Build QR (CRT):** overlay negro cubre la página. El QR se dibuja módulo por módulo en Canvas 2D con scan CRT izq→der, arriba→abajo. Scanlines/glow leve CSS.
2. **QR estático:** QR completo queda visible un instante breve (lock-in sutil).
3. **Móvil + enfoque:** aparece el contorno del móvil (geometría landing) centrado sobre el QR. Un cuadro rojo en el centro hace enfoque/scan (pulso/lock) como captura/escaneo.
4. **Flash captura:** flash breve tipo screenshot.
5. **Reveal página:** la página real aparece desde el centro con máscara que se expande (reveal circular/rectangular suave). Overlay se desvanece y se desmonta.

## Comportamiento

- Dispara en carga inicial y en cada cambio de ruta (`pathname`).
- Bloquea interacción mientras está activo (`fixed inset-0`, alto z-index).
- `prefers-reduced-motion: reduce`: saltar animación, no mostrar overlay (o mostrar contenido directo).
- Sin dependencia de red; duración fija/animada.
- Reusable como componente (ej. `QrLoadingOverlay`).

## Archivos previstos (implementación)

- `src/components/QrLoadingOverlay.tsx` (o nombre equivalente): overlay + canvas + secuencia.
- `src/components/DeviceMockup.tsx` o extracción de geometría móvil reutilizable (solo si hace falta evitar duplicación; preferir reuse mínimo).
- `src/App.tsx` / layout: montar overlay por ruta.
- `src/style.css`: keyframes/clases de scanlines, flash, mask reveal (si no se resuelve todo en canvas).
- `public/animqr-alejandro-gr01-github-io-menu-qr.svg`: fuente (sin modificar).

## Fuera de alcance

- WebGL / shaders.
- Cambiar el QR asset.
- Sonidos.
- Esperar carga real de assets.
