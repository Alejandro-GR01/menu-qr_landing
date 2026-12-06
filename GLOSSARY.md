# Menu QR Landing

Landing promocional de Menu QR Desktop App. Define el lenguaje compartido para la landing.

## Language

**QR loading overlay**:
Overlay de carga `fixed inset-0` que cubre la página durante la animación de entrada/cambio de ruta y se desmonta al revelar el contenido.
_Avoid_: splash screen, preloader genérico

**CRT scan reveal**:
Construcción del QR en Canvas 2D revelando módulos blancos sobre fondo negro en orden de escaneo CRT (izquierda→derecha, arriba→abajo), con scanlines/glow leve.
_Avoid_: fade-in del QR, animación aleatoria de píxeles

**Lock-in**:
Pausa breve con el QR completo estático (leve acento visual) que marca que el QR terminó de formarse antes del escaneo con móvil.
_Avoid_: loader infinito

**Scan frame**:
Contorno SVG del móvil (misma geometría que `MobileFrame` de la landing) centrado sobre el QR, con un cuadro rojo en el centro que simula enfoque/captura.
_Avoid_: mockup de teléfono con screenshot

**Capture flash**:
Destello breve tipo captura de pantalla al confirmar el escaneo del QR dentro del **Scan frame**.
_Avoid_: transición fade genérica

**Center mask reveal**:
Revelado de la página real desde el centro mediante una máscara que se expande hasta mostrar el contenido y desmontar el **QR loading overlay**.
_Avoid_: corte seco, slide lateral
