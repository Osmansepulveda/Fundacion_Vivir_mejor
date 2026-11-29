# AGENTS.md

Instrucciones para el mantenimiento del repositorio y para agentes que trabajen en él.

## Contexto

Este repositorio es el sitio institucional de **Fundación Vivir Mejor**. El sitio incluye inicio, about, eventos, logros, artículos estáticos, suscripción y donaciones con Stripe.

El contenido no viene de un CMS: está declarado en el código. La navegación y el footer se repiten en varias páginas, así que un cambio de enlaces debe aplicarse en todas las páginas afectadas.

## Comandos

Usar siempre pnpm (el lockfile es de pnpm 9):

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
```

Verificaciones adicionales:

```bash
pnpm exec tsc --noEmit
pnpm lint
```

`next.config.js` omite lint y validación de tipos durante `pnpm build`. Pueden existir errores de tipos preexistentes no relacionados con el cambio; no los “arregles” de forma opportunistic a menos que se pidan. `pnpm lint` requiere crear una configuración de ESLint, que hoy no está incluida.

No ejecutar comandos de git (status, diff, add, commit, push, etc.) salvo petición explícita del usuario.

## Estructura y responsabilidades

| Ruta | Contenido |
| --- | --- |
| `app/layout.tsx` | Layout raíz, metadatos, fuente, `ThemeProvider`, `Toaster` y botón flotante de WhatsApp. |
| `app/globals.css` | Única hoja de estilos global; Tailwind y variables de tema. |
| `app/page.tsx` | Inicio, eventos destacados, eventos recientes y suscripción. |
| `app/about/page.tsx` | Misión, visión, equipo y contacto. |
| `app/articles/page.tsx` | Eventos y artículos listados en el array `articles`. |
| `app/topics/page.tsx` | Logros de la fundación. |
| `app/donate/page.tsx` | Donaciones y estado del checkout. |
| `app/blog/[slug]/page.tsx` | Mapa estático `blogPosts` y `generateStaticParams`. |
| `app/blog/[slug]/ClientBlogPost.tsx` | Renderizado del artículo y acciones de compartir/copiar enlace. |
| `app/actions/stripe.ts` | Server action que crea la sesión de checkout. |
| `components/checkout.tsx` | Checkout embebido de Stripe. |
| `components/ui/` | Componentes reutilizables; seguir el patrón `forwardRef` + `cn` + variantes `cva`. |
| `lib/products.ts` | Montos de donación en centavos COP y su texto visible. |
| `lib/stripe.ts` | Cliente Stripe de servidor. |
| `public/images/` | Logos y fotografías del sitio. |
| `static.json` | Configuración de hosting estático con `root: out`. |
| `.env.example` | Plantilla de variables de entorno, sin valores. |

No reintroducir plantillas HTML fuera de `app/` ni hojas de estilos globales fuera de `app/`; los estilos viven en `app/globals.css`.

## Convenciones

- Usar App Router. Agregar `"use client"` únicamente en archivos con hooks, eventos o APIs del navegador.
- Colocar lógica de servidor en Server Actions (`app/actions/`) o archivos con `import "server-only"`.
- Usar el alias `@/` para importaciones internas.
- Mantener los estilos con Tailwind y las variables CSS de `app/globals.css`.
- Usar `next/image` con recursos de `public/images/`; las imágenes están configuradas sin optimizar.
- Los montos de `lib/products.ts` deben guardarse en centavos y su `displayPrice` debe coincidir con `priceInCents`.
- `STRIPE_SECRET_KEY` es exclusiva de servidor. `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` es pública por diseño. Nunca versionar `.env.local` ni valores reales.
- Los toasts cierran a los 4 segundos (rango 3–5 s) y se eliminan del estado y del DOM; el botón de cerrar hace lo mismo. No restaurar el retardo anterior de 1.000.000 ms.
- Evitar comentarios innecesarios; solo agregarlos cuando expliquen una restricción no evidente.
- No editar `node_modules/` ni `.next/`.

## Cómo actualizar contenido

- **Nuevo artículo:** agregar una entrada a `blogPosts` en `app/blog/[slug]/page.tsx` con slug, categoría, imagen existente en `public/images/` y `relatedPosts`. `generateStaticParams()` lo publicará automáticamente.
- **Nuevo evento:** agregarlo al array `articles` en `app/articles/page.tsx` y, si debe destacarse, al listado de `app/page.tsx`.
- **Nuevo logro:** agregarlo al listado en `app/topics/page.tsx`.
- **Nuevo monto de donación:** agregarlo a `PRODUCTS` en `lib/products.ts`; el checkout lo mostrará sin cambios adicionales.
- **Nueva página:** crear `app/<ruta>/page.tsx` y actualizar los encabezados/footers donde aparezca la navegación.

## Flujo recomendado

1. Leer los archivos relacionados antes de editar y respetar su estilo.
2. Hacer el cambio mínimo necesario; no refactorizar código ajeno sin pedirlo.
3. Verificar con `pnpm build` y, si el cambio afecta tipos, con `pnpm exec tsc --noEmit`.
4. Resumir los archivos modificados y las verificaciones ejecutadas. No hacer commit ni push sin que se solicite.
