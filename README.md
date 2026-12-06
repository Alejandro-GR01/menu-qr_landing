<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/Alejandro-GR01/menu-qr_landing/blob/main/public/icon.png">
  <img alt="Menú QR" src="https://github.com/Alejandro-GR01/menu-qr_landing/blob/main/public/icon.png" width="64" height="64">
</picture>

# Menú QR — Landing Page

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![React Router](https://img.shields.io/badge/Router-7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222222?logo=githubpages&logoColor=white)](https://pages.github.com)

Landing page promocional de **Menú QR** — una app de escritorio que convierte cualquier PC en un servidor local de menú digital con QR. Sin internet, sin mensualidades, sin complicaciones.

➡️ **Landing en vivo:** [Alejandro-GR01.github.io/menu-qr_landing](https://Alejandro-GR01.github.io/menu-qr_landing)

---

## Páginas

La landing es **multi-página** con React Router (BrowserRouter + fallback `404.html` para GitHub Pages):

| Ruta               | Página           | Contenido                                                                                                                                                         |
| ------------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                | Home             | Hero (mockups desktop/mobile + fondo ambiental), features, cómo funciona, comparación papel/nube/local, dashboard admin, tech stack, CTA                          |
| `/funcionalidades` | Feature showcase | Header + primeros pasos + infraestructura red local + galería de las **18 vistas reales de la app** en mockups SVG (LaptopFrame + MobileFrame) con tabs y filtros |
| `/contacto`        | Contacto         | Header + pasos de entrega + formulario (correo o teléfono) + FAQ + contacto directo por email (el `.exe` de Windows se entrega tras el contacto)                  |
| `*`                | 404              | Página aislada full-viewport con CTA único                                                                                                                        |

> Todos los headers comparten el **fondo ambiental** del hero (glow naranja + dorado + grilla) vía el componente `AmbientGlow`.

## Stack

| Capa       | Tecnología                                                      |
| ---------- | --------------------------------------------------------------- |
| Framework  | React 19 + TypeScript 6                                         |
| Build      | Vite 8                                                          |
| Estilos    | Tailwind CSS v4                                                 |
| Icons      | Lucide React                                                    |
| Tipografía | Geist Variable                                                  |
| Routing    | React Router (BrowserRouter + basename)                         |
| Imágenes   | AVIF con fallback nativo a PNG (SVG `<image>` `xMinYMin slice`) |
| Deploy     | `pnpm deploy` → branch `gh-pages` (paquete npm `gh-pages`)      |

## Desarrollo

```bash
pnpm dev        # Dev server con HMR
pnpm build      # Build producción → dist/
pnpm preview    # Preview del build
pnpm lint       # ESLint
```

## Variables de entorno (formulario de contacto)

El formulario usa [EmailJS](https://www.emailjs.com/) para enviar solicitudes sin backend.

1. Crea una cuenta en EmailJS y configura un **servicio** y una **plantilla**.
2. En la plantilla define el correo de destino `alejandrogr01dev@gmail.com` y estas variables:
   - `{{name}}`, `{{contact}}`, `{{contact_type}}`, `{{contact_href}}`, `{{email}}`, `{{phone}}`, `{{business}}`, `{{city}}`, `{{type}}`, `{{message}}`, `{{time}}`
   - `{{contact}}` trae el dato elegido (correo o teléfono), `{{contact_type}}` indica cuál es y `{{contact_href}}` trae el link (`mailto:` o `tel:`).
   - Si usas **Reply-To** en EmailJS, configúralo con `{{email}}` (solo aplica cuando el contacto es correo).
3. Copia el archivo de ejemplo y completa tus claves:

```bash
cp .env.example .env
```

4. Abre `.env` y completa los valores:

```env
VITE_EMAILJS_SERVICE_ID=tu_service_id
VITE_EMAILJS_TEMPLATE_ID=tu_template_id
VITE_EMAILJS_PUBLIC_KEY=tu_public_key
```

> `.env` está ignorado por git. No subas tus claves al repositorio.

## Deploy (manual)

```bash
pnpm run deploy   # build + copia dist/index.html a dist/404.html + push a gh-pages
```

No hay workflow automático: el deploy corre localmente y publica la branch `gh-pages`.

**Requisito GitHub Pages:** `Settings → Pages → Source: Deploy from a branch → gh-pages → / (root)`

## Vistas reales de la app

Las **18 vistas** de Menú QR (desktop + mobile) están en `public/views/` como pares **PNG + AVIF**, capturadas con Playwright desde la app en desarrollo:

| Vista                   | Desktop                      | Mobile                      |
| ----------------------- | ---------------------------- | --------------------------- |
| Login                   | `login-desktop`              | `login-mobile`              |
| Dashboard               | `admin-dashboard-desktop`    | `admin-dashboard-mobile`    |
| Turnos                  | `admin-shifts-desktop`       | `admin-shifts-mobile`       |
| Configuración + Promos  | `admin-config-desktop`       | `admin-config-mobile`       |
| Categorías              | `admin-categories-desktop`   | `admin-categories-mobile`   |
| Productos + Drag & Drop | `admin-products-desktop`     | `admin-products-mobile`     |
| QR Menú                 | `admin-qr-desktop`           | `admin-qr-mobile`           |
| QR WiFi                 | `admin-qr-wifi-desktop`      | `admin-qr-wifi-mobile`      |
| Vista previa menú       | `admin-menu-preview-desktop` | `admin-menu-preview-mobile` |
| Backup/Restore          | `admin-db-desktop`           | `admin-db-mobile`           |
| Tickets                 | `admin-tickets-desktop`      | `admin-tickets-mobile`      |
| Sellers                 | `admin-sellers-desktop`      | `admin-sellers-mobile`      |
| Impresora               | `admin-printer-desktop`      | `admin-printer-mobile`      |
| Menú público            | `menu-public-desktop`        | `menu-public-mobile`        |
| Promoción flotante      | `menu-promotion-desktop`     | `menu-promotion-mobile`     |
| POS seller              | `seller-pos-desktop`         | `seller-pos-mobile`         |
| Cuentas del POS         | `seller-cuentas-desktop`     | `seller-cuentas-mobile`     |
| Tickets seller          | `seller-tickets-desktop`     | `seller-tickets-mobile`     |

Para regenerarlas: ver `docs/issues/issue1.md` (flujo Playwright + conversión AVIF con `scripts/convert-avif.mjs`).

## Proyecto Principal

La app de escritorio promocionada vive en un repo privado. Para solicitar acceso:

➡️ **Contacto:** [alejandrogr01dev@gmail.com](mailto:alejandrogr01dev@gmail.com?subject=Solicitud%20Menu%20QR)

## Creador

- GitHub: [Alejandro-GR01](https://github.com/Alejandro-GR01)
- LinkedIn: [alejandro-gr01](https://www.linkedin.com/in/alejandro-gr01)
