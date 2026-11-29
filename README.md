# Fundación Vivir Mejor

Sitio institucional de la Fundación Vivir Mejor. Presenta la misión y visión de la organización, eventos y logros comunitarios, artículos sobre salud y bienestar, un formulario de suscripción y una sección de donaciones con pago integrado de Stripe.

El proyecto usa el App Router de Next.js 14, TypeScript y Tailwind CSS. El contenido principal está definido en el código (no hay CMS): los eventos viven en `app/articles/page.tsx`, los artículos en `app/blog/[slug]/page.tsx`, los logros en `app/topics/page.tsx` y los montos de donación en `lib/products.ts`.

## Stack

- **Next.js 14** con App Router, Server Actions y generación estática de páginas.
- **React 18** y **TypeScript**.
- **Tailwind CSS 3** con variables de color en `app/globals.css`, `tailwindcss-animate` y `@tailwindcss/typography`.
- **Radix UI Toast**, `class-variance-authority`, `clsx` y `tailwind-merge` para los componentes de interfaz en `components/ui/`.
- **next-themes** para el modo claro/oscuro y **lucide-react** para los iconos.
- **Stripe**: `stripe` en servidor y `@stripe/stripe-js` / `@stripe/react-stripe-js` para el checkout embebido.
- **pnpm 9** como gestor de dependencias.

## Requisitos

- Node.js 18.17 o superior (se recomienda 20 LTS).
- pnpm 9 o superior.

## Instalación

```bash
pnpm install
```

Copia `.env.example` a `.env.local` y completa las credenciales de Stripe antes de probar los pagos. El archivo `.env.local` está ignorado por Git y no debe versionarse.

## Variables de entorno

| Variable | Ámbito | Uso |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Servidor | Crea las sesiones de checkout en `app/actions/stripe.ts` mediante `lib/stripe.ts`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Cliente | Carga Stripe en `components/checkout.tsx` para el checkout embebido. |

Si alguna falta, la sección de pago muestra un estado de error en lugar de intentar iniciar una sesión.

## Comandos

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
```

`pnpm dev` levanta el servidor en `http://localhost:3000`, `pnpm build` genera la compilación de producción y `pnpm start` la sirve.

También existe `pnpm lint`, pero el proyecto todavía no incluye una configuración de ESLint; `next.config.js` omite lint y validación de tipos durante `pnpm build`. Para revisar tipos manualmente usa `pnpm exec tsc --noEmit`.

## Estructura

```text
app/
  layout.tsx              Layout raíz, metadatos, fuente, ThemeProvider, Toaster y botón de WhatsApp
  globals.css             Estilos globales de Tailwind y variables de tema
  page.tsx                Inicio: eventos destacados, eventos recientes y suscripción
  about/page.tsx          Misión, visión, equipo y contacto
  articles/page.tsx       Listado de eventos y contenido relacionado
  topics/page.tsx         Logros de la fundación
  donate/page.tsx         Donaciones y checkout embebido de Stripe
  blog/[slug]/page.tsx    Contenido estático de los artículos y generateStaticParams
  blog/[slug]/ClientBlogPost.tsx  Renderizado cliente del artículo y acciones de compartir
  actions/stripe.ts       Server action que crea la sesión de pago
  not-found.tsx           Página 404
components/
  checkout.tsx            Integración con EmbeddedCheckout de Stripe
  ArticleCard.tsx         Tarjeta reutilizable de artículos/eventos
  theme-provider.tsx      Proveedor de next-themes
  ui/                     Componentes reutilizables (botón, tarjeta, input, toasts)
lib/
  products.ts             Montos de donación en centavos COP
  stripe.ts               Cliente Stripe de servidor
  utils.ts                Helper cn para clases de Tailwind
public/images/            Logos y fotografías usadas por el sitio
static.json               Configuración de hosting estático (root: out)
AGENTS.md                 Instrucciones para mantenimiento y agentes
```

## Comportamiento de los toasts

Los avisos usan `components/ui/use-toast.ts` y `components/ui/toaster.tsx`. Se cierran automáticamente a los 4 segundos, dentro del rango de 3 a 5 segundos, y se eliminan tanto del estado como del DOM. El botón de cerrar aplica la misma eliminación.

## Despliegue

`next.config.js` deja las imágenes sin optimizar, habilita `trailingSlash` y relaja las comprobaciones de lint y tipos durante la compilación. `static.json` apunta a `out` para un hosting estático, pero actualmente no hay un script de exportación: `pnpm build` genera el resultado en `.next`.
