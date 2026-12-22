import type { NextConfig } from "next";
import path from "path";
import regionesDatos from "./lib/datos/regiones-catalogo.json";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.join(__dirname),
  },
  experimental: {
    // Avoid exhausting memory while prerendering the country/course catalog.
    cpus: 2,
    // Cada grupo de rutas tiene su propio root layout, así que el 404 global
    // se declara en app/global-not-found.tsx.
    globalNotFound: true,
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-select",
      "@radix-ui/react-tooltip",
      "@radix-ui/react-popover",
      "@radix-ui/react-collapsible",
      "@radix-ui/react-scroll-area",
      "@radix-ui/react-slot",
      "recharts",
      "sonner",
    ],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 14,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "mail.programbi.com",
      },
      {
        protocol: "https",
        hostname: "flagcdn.com",
      },
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
    ],
  },
  async redirects() {
    // ── FUENTE ÚNICA DE REDIRECCIONES ─────────────────────────────────────
    // La fuente de verdad es `vercel.json`: es la tabla que rige en
    // Production (Vercel la aplica en el edge antes de Next).
    //
    // Esta función replica EXACTAMENTE esa tabla —mismo orden, mismos
    // orígenes y mismos destinos— porque `next start` local NO lee
    // `vercel.json` y el verificador `scripts/smoke-redirects.mjs` corre
    // contra local. Si cambia una regla, se cambia en los dos archivos a la
    // vez; si alguna vez difieren, en Vercel manda `vercel.json`.
    //
    // Reglas duras de esta tabla:
    //  1. Cero cadenas: ningún destino vuelve a redirigir (todos dan 200,
    //     salvo las rutas con sesión: /ai y /comunidad/ajustes).
    //  2. Las reglas de `/products/*` específicas van ANTES del comodín
    //     `/products/:path*`; si no, el comodín se las come.
    //  3. Las reglas de apex → www van PRIMERO para que un request al apex
    //     no encadene "legacy 301 + apex 301".
    //  4. Nada de destinos que dependan de variables de entorno: `/pages/webinar`
    //     va siempre a `/cursos`, igual que en Production (el JSON de Vercel no
    //     evalúa env y una tabla env-dependiente rompe la paridad local/Vercel).
    //  5. Destinos con `#ancla` (p. ej. `/empresas#contacto`): la sección
    //     `id="contacto"` existe en /empresas (components/empresas/empresas-landing.tsx).
    return [
      // ── Apex → www (canónico). Primero de todo. ─────────────────────────
      {
        source: "/",
        has: [{ type: "host", value: "programbi.com" }],
        destination: "https://www.programbi.com/",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "programbi.com" }],
        destination: "https://www.programbi.com/:path*",
        statusCode: 301,
      },
      {
        source: "/",
        has: [{ type: "host", value: "programbi.cl" }],
        destination: "https://www.programbi.com/",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "programbi.cl" }],
        destination: "https://www.programbi.com/:path*",
        statusCode: 301,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.programbi.cl" }],
        destination: "https://www.programbi.com/",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.programbi.cl" }],
        destination: "https://www.programbi.com/:path*",
        statusCode: 301,
      },
      // Los redirects del host capacitaciones.programbi.cl viven únicamente en vercel.json.

      // Las URL de portadas que ya se compartieron apuntan al póster vigente.
      {
        source: "/images/courses/analitica-financiera.webp",
        destination: "/images/courses/videos/mercado-financiero-poster.webp",
        statusCode: 301,
      },
      {
        source: "/images/courses/analitica-financiera-card.webp",
        destination: "/images/courses/videos/mercado-financiero-poster.webp",
        statusCode: 301,
      },
      {
        source: "/images/courses/:curso(access|analisis-de-datos|analitica-mineria|claude|copilot|excel|ia-productividad|machine-learning|mercado-financiero|power-automate|power-bi|python|sql-server)-card.webp",
        destination: "/images/courses/videos/:curso-poster.webp",
        statusCode: 301,
      },
      {
        source: "/images/courses/:curso(access|analisis-de-datos|analitica-mineria|claude|copilot|excel|ia-productividad|machine-learning|mercado-financiero|power-automate|power-bi|python|sql-server).webp",
        destination: "/images/courses/videos/:curso-poster.webp",
        statusCode: 301,
      },
      {
        source: "/images/courses/:curso(access|analisis-de-datos|analitica-mineria|claude|copilot|excel|ia-productividad|machine-learning|mercado-financiero|power-automate|power-bi|python|sql-server).jpg",
        destination: "/images/courses/videos/:curso-poster.webp",
        statusCode: 301,
      },

      // ── Canibalización de rutas → URLs canónicas ────────────────────────
      {
        source: "/curso-power-bi",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/curso-power-bi",
        destination: "/:pais/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/curso-python",
        destination: "/cursos/python",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/curso-python",
        destination: "/:pais/cursos/python",
        statusCode: 301,
      },
      {
        source: "/curso-sql-online",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/curso-sql-online",
        destination: "/:pais/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/versus/power-bi-vs-excel",
        destination: "/guias/power-bi-vs-excel",
        statusCode: 301,
      },
      {
        source: "/versus/desafio-latam-vs-programbi",
        destination: "/versus",
        statusCode: 301,
      },
      {
        source: "/analisis-de-datos-mineria",
        destination: "/power-bi-mineria-chile",
        statusCode: 301,
      },
      {
        source: "/faq",
        destination: "/preguntas-frecuentes",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/faq",
        destination: "/:pais/preguntas-frecuentes",
        statusCode: 301,
      },

      // ── Legacy WordPress (`/pages/*`) ───────────────────────────────────
      // `/pages/` (con barra final) lo normaliza la plataforma con un 308 a
      // `/pages` antes de evaluar esta tabla; por eso no hay regla propia.
      {
        source: "/pages/cursos-1",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/pages/cursos",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/pages/contacto",
        destination: "/empresas#contacto",
        statusCode: 301,
      },
      {
        source: "/pages/contact",
        destination: "/empresas#contacto",
        statusCode: 301,
      },
      {
        source: "/pages/empresas",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/pages/bootcamp",
        destination: "/cursos/analisis-de-datos",
        statusCode: 301,
      },
      {
        source: "/pages/bootcamps",
        destination: "/cursos/analisis-de-datos",
        statusCode: 301,
      },
      {
        source: "/pages/bootcamps/:rest*",
        destination: "/cursos/analisis-de-datos",
        statusCode: 301,
      },
      {
        source: "/pages/webinar",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/pages",
        destination: "/cursos",
        statusCode: 301,
      },

      // ── Contacto, cuenta y comercio legacy ──────────────────────────────
      {
        source: "/contacto",
        destination: "/empresas#contacto",
        statusCode: 301,
      },
      {
        source: "/consultorias",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/consultoria",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/asesorias",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/campus",
        destination: "/login",
        statusCode: 301,
      },
      {
        source: "/auth/login",
        destination: "/login",
        statusCode: 301,
      },
      {
        source: "/account",
        destination: "/login",
        statusCode: 301,
      },
      {
        source: "/account/:rest*",
        destination: "/login",
        statusCode: 301,
      },
      {
        source: "/checkout",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/search",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/cart",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/recommendations/products",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/recommendations/products/:rest*",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/apps/:rest*",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/collections/:rest*",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/programa-bi",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/programa-bi/:rest*",
        destination: "/cursos",
        statusCode: 301,
      },

      // ── Blog legacy (WordPress) y consolidación /newsletter → /blog ─────
      {
        source: "/blogs/news",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/blogs/:rest*",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/newsletter",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/newsletter/:slug",
        destination: "/blog/:slug",
        statusCode: 301,
      },

      // ── Shopify `/products/*`: específicas primero, comodín al final ────
      // Los slugs con "minería" y "financiero" van antes que los comodines
      // genéricos que también los capturarían.
      {
        source: "/products/curso-analisis-de-datos-para-la-mineria",
        destination: "/cursos/analitica-mineria",
        statusCode: 301,
      },
      {
        source: "/products/curso-de-analisis-de-datos-para-el-sector-financiero",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/products/curso-power-bi",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/products/curso-de-power-bi",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/products/curso-power-bi-online",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/products/:handle(power-bi.*)",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/products/:handle(curso-analisis-de-datos.*)",
        destination: "/cursos/analisis-de-datos",
        statusCode: 301,
      },
      {
        source: "/products/:handle(curso-sql.*)",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/products/:handle(sql-server.*)",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*python.*)",
        destination: "/cursos/python",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*excel.*)",
        destination: "/cursos/excel",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*power-automate.*)",
        destination: "/cursos/power-automate",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*machine.*)",
        destination: "/cursos/machine-learning",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*mineria.*)",
        destination: "/cursos/analitica-mineria",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*mercado-financiero.*)",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/products/:handle(.*financiero.*)",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      // No hay ficha de Big Data en el catálogo actual: al índice de cursos.
      {
        source: "/products/big-data-program-bi",
        destination: "/cursos",
        statusCode: 301,
      },
      // Comodín final de la familia /products. Siempre al final.
      {
        source: "/products/:path*",
        destination: "/cursos",
        statusCode: 301,
      },

      // ── Slugs de curso renombrados ──────────────────────────────────────
      {
        source: "/cursos/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/cursos/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/cursos/copilot-studio/:rest*",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/cursos/sql",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/cursos/sql/:rest*",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/cursos/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/cursos/analitica-financiera/:rest*",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/guias/curso-online-vs-presencial",
        destination: "/guias/curso-online-vs-presencial-power-bi",
        statusCode: 301,
      },
      {
        source: "/curso-online-vs-presencial",
        destination: "/guias/curso-online-vs-presencial-power-bi",
        statusCode: 301,
      },
      {
        source: "/cursos/chatgpt",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cursos/chatgpt/:rest*",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cursos/gemini",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cursos/gemini/:rest*",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/guias/curso-chatgpt-chile",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/guias/curso-gemini-chile",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/co/guias/curso-chatgpt-colombia",
        destination: "/co/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/co/guias/curso-gemini-colombia",
        destination: "/co/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/mx/guias/curso-chatgpt-mexico",
        destination: "/mx/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/mx/guias/curso-gemini-mexico",
        destination: "/mx/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/pe/guias/curso-chatgpt-peru",
        destination: "/pe/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/pe/guias/curso-gemini-peru",
        destination: "/pe/cursos/ia-productividad",
        statusCode: 301,
      },

      // ── 301 directos (espejo de vercel.json): van ANTES de los genéricos
      // `/:pais/...` para evitar cadenas de 2 saltos y ahorro de Fluid CPU.
      {
        source: "/cl/curso-power-bi",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/copilot-studio/:rest*",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/cl/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/cl/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/sql",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/cl/sql",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/analitica-financiera/:rest*",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/cl/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/chatgpt",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/chatgpt/:rest*",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/gemini",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/cl/cursos/gemini/:rest*",
        destination: "/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/es/curso-power-bi",
        destination: "/es/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/es/cursos/copilot-studio/brochure",
        destination: "/es/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/es/cursos/copilot-studio",
        destination: "/es/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/es/cursos/copilot-studio/:rest*",
        destination: "/es/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/es/copilot-studio/brochure",
        destination: "/es/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/es/copilot-studio",
        destination: "/es/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/es/cursos/sql",
        destination: "/es/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/es/sql",
        destination: "/es/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/es/cursos/analitica-financiera",
        destination: "/es/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/es/cursos/analitica-financiera/:rest*",
        destination: "/es/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/es/analitica-financiera",
        destination: "/es/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/en/curso-power-bi",
        destination: "/cursos/power-bi",
        statusCode: 301,
      },
      {
        source: "/en/cursos/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/en/cursos/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/en/cursos/copilot-studio/:rest*",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/en/copilot-studio/brochure",
        destination: "/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/en/copilot-studio",
        destination: "/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/en/cursos/sql",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/en/sql",
        destination: "/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/en/cursos/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/en/cursos/analitica-financiera/:rest*",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/en/analitica-financiera",
        destination: "/cursos/mercado-financiero",
        statusCode: 301,
      },

      // ── Slugs de curso renombrados por país ─────────────────────────────
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/copilot-studio/brochure",
        destination: "/:pais/cursos/copilot/brochure",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/copilot-studio",
        destination: "/:pais/cursos/copilot",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/sql",
        destination: "/:pais/cursos/sql-server",
        statusCode: 301,
      },
      {
        source: "/:pais/cursos/analitica-financiera",
        destination: "/:pais/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/:pais/cursos/analitica-financiera/:rest*",
        destination: "/:pais/cursos/mercado-financiero",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/chatgpt",
        destination: "/:pais/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/chatgpt/:rest*",
        destination: "/:pais/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/gemini",
        destination: "/:pais/cursos/ia-productividad",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/cursos/gemini/:rest*",
        destination: "/:pais/cursos/ia-productividad",
        statusCode: 301,
      },

      // ── Bolsa de trabajo retirada ──────────────────────────────────────
      {
        source: "/empleos/para-empresas",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/empleos",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/empleos/:rest*",
        destination: "/cursos",
        statusCode: 301,
      },
      {
        source: "/comunidad/empleos",
        destination: "/comunidad",
        statusCode: 301,
      },
      {
        source: "/admin/empleos",
        destination: "/admin",
        statusCode: 301,
      },

      // ── Comunidad: rutas movidas (destinos con sesión, no SEO) ──────────
      {
        source: "/comunidad/configuracion",
        destination: "/comunidad/ajustes",
        statusCode: 301,
      },
      {
        source: "/comunidad/ai",
        destination: "/ai",
        statusCode: 301,
      },
      {
        source: "/comunidad/ai/:rest*",
        destination: "/ai/:rest*",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/administracion-de-la-seguridad-y-saluden-el-trabajo",
        destination: "/co/datos/carreras/administracion-de-la-seguridad-y-salud-en-el-trabajo",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/implementacion-power-bi",
        destination: "/implementacion-power-bi",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/migrar-excel-a-power-bi",
        destination: "/migrar-excel-a-power-bi",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/curso-power-bi-vs-pack-adopcion",
        destination: "/curso-power-bi-vs-pack-adopcion",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/nosotros",
        destination: "/nosotros",
        statusCode: 301,
      },
      {
        source: "/:pais(ar|bo|co|cr|ec|sv|gt|hn|mx|ni|pa|py|pe|do|uy|ve|us|es)/por-que-fallan-proyectos-power-bi",
        destination: "/por-que-fallan-proyectos-power-bi",
        statusCode: 301,
      },
      {
        source: "/:pais(bo|cr|do|ec|gt|hn|ni|pa|py|sv|uy|ve)/empresas",
        destination: "/empresas",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/comunicacion-socialy-periodismo",
        destination: "/co/datos/carreras/comunicacion-social-y-periodismo",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/tecnolgia-en-gestion-integrada-de-la-calidad-medio-ambiente-seguridad-y-salud-ocupacional",
        destination: "/co/datos/carreras/tecnologia-en-gestion-integrada-de-la-calidad-medio-ambiente-seguridad-y-salud-ocupacional",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/tecnonologia-en-gestion-integrada-de-la-calidad-medio-ambiente-seguridad-y-salud-ocupacional",
        destination: "/co/datos/carreras/tecnologia-en-gestion-integrada-de-la-calidad-medio-ambiente-seguridad-y-salud-ocupacional",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/licenciatura-en-lenguas-extranjeras-con-nfasis-en-ingl-s-franc-s",
        destination: "/co/datos/carreras/licenciatura-en-lenguas-extranjeras-ingles-frances",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/licenciatura-en-educacion-basica-con-enfasis-en-humanidades-y-lengua-castellana",
        destination: "/co/datos/carreras/licenciatura-en-educacion-basica-con-enfasis-en-humanidades-lengua-castellana",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/tecnologia-en-mantenimiento-mecanico-insustrial",
        destination: "/co/datos/carreras/tecnologia-en-mantenimiento-mecanico-industrial",
        statusCode: 301,
      },
      {
        source: "/co/datos/carreras/tecnologia-en-gestion-de-la-seguridad-y-salud-en-eltrabajo",
        destination: "/co/datos/carreras/tecnologia-en-gestion-de-la-seguridad-y-salud-en-el-trabajo",
        statusCode: 301,
      },
      {
        source: "/datos/carreras/ingenieria-civil-bioquimica",
        destination: "/datos/carreras/bioquimica",
        statusCode: 301,
      },
      // ── Guías consolidadas a la versión raíz ───────────────────────────
      {
        source: "/ar/guias/power-bi-vs-tableau",
        destination: "/guias/power-bi-vs-tableau",
        statusCode: 301,
      },
      {
        source: "/pe/guias/power-bi-vs-tableau",
        destination: "/guias/power-bi-vs-tableau",
        statusCode: 301,
      },
      {
        source: "/cr/guias/power-bi-vs-tableau",
        destination: "/guias/power-bi-vs-tableau",
        statusCode: 301,
      },
      {
        source: "/pe/guias/curso-online-vs-presencial-power-bi",
        destination: "/guias/curso-online-vs-presencial-power-bi",
        statusCode: 301,
      },
      {
        source: "/cr/guias/curso-online-vs-presencial-power-bi",
        destination: "/guias/curso-online-vs-presencial-power-bi",
        statusCode: 301,
      },
    ];
  },
  async headers() {
    const embeds = ["nacional", ...regionesDatos.map(({ slug }) => slug)].join("|");
    const csp = [
              "default-src 'self';",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://scripts.clarity.ms https://s3.tradingview.com https://*.tradingview.com;",
              "style-src 'self' 'unsafe-inline';",
              "img-src 'self' data: blob: https://images.unsplash.com https://cdn.shopify.com https://img.youtube.com https://mail.programbi.com https://flagcdn.com https://i.pravatar.cc https://www.svgrepo.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.clarity.ms https://*.tradingview.com https://*.supabase.co;",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.mercadopago.com https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms https://*.tradingview.com https://huggingface.co https://cdn-lfs.huggingface.co https://cdn-lfs-us-1.huggingface.co https://api.pwnedpasswords.com;",
              "frame-src 'self' https://*.youtube.com https://*.youtube-nocookie.com https://*.tradingview.com;",
              "media-src 'self' blob: https://mail.programbi.com;",
              "font-src 'self' data:;",
              "object-src 'none';",
              "base-uri 'self';",
              "form-action 'self';",
    ].join(" ");
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `${csp} frame-ancestors 'none';`,
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
      {
        // Solo las tarjetas embed pueden insertarse en otros sitios.
        source: `/datos/desempleo/embed/:territorio(${embeds})`,
        headers: [
          { key: "Content-Security-Policy", value: `${csp} frame-ancestors *;` },
          { key: "X-Robots-Tag", value: "noindex, follow" },
        ],
      },
      {
        source: "/datos/carreras/embed/:ranking*",
        headers: [
          { key: "Content-Security-Policy", value: `${csp} frame-ancestors *;` },
          { key: "X-Robots-Tag", value: "noindex, follow" },
        ],
      },
      {
        source: "/datos/inflacion/embed/:chart*",
        headers: [
          { key: "Content-Security-Policy", value: `${csp} frame-ancestors *;` },
          { key: "X-Robots-Tag", value: "noindex, follow" },
        ],
      },
      {
        source: "/:pais(co|ar|mx|pe)/datos/:seccion(desempleo|inflacion|carreras|salario-minimo)/embed/:chart*",
        headers: [
          { key: "Content-Security-Policy", value: `${csp} frame-ancestors *;` },
          { key: "X-Robots-Tag", value: "noindex, follow" },
        ],
      },
      {
        source: `/:path((?!datos/desempleo/embed/(?:${embeds})(?:/)?$|datos/(?:carreras|inflacion)/embed/|(?:co|ar|mx|pe)/datos/(?:desempleo|inflacion|carreras|salario-minimo)/embed/).*)`,
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/datos/carreras/csv/:file*",
        headers: [{ key: "X-Robots-Tag", "value": "noindex, nofollow" }],
      },
      {
        source: "/datos/:path(.*\\.(?:csv|xlsx))",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/pe/:path(.*\\.(?:csv|xlsx))",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/co/:path(.*\\.(?:csv|xlsx))",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/mx/:path(.*\\.(?:csv|xlsx))",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/ar/:path(.*\\.(?:csv|xlsx))",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
