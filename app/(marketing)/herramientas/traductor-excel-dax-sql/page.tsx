import type { Metadata } from "next";
import Link from "next/link";
import { CtaContextualHerramienta } from "@/components/herramientas/CtaContextualHerramienta";
import { LeadMagnetInline } from "@/components/herramientas/LeadMagnetInline";
import { TablaEquivalenciasExcel } from "@/components/herramientas/TablaEquivalenciasExcel";
import { TraductorExcelDaxSqlClient } from "@/components/herramientas/TraductorExcelDaxSqlClient";
import { EXCEL_FUNCTIONS_MAP } from "@/lib/herramientas/excel-traductor";
import { RECURSO_TRADUCTOR_EXCEL } from "@/lib/leads-magnet";
import { SITE_URL, absoluteUrl, breadcrumbJsonLd, jsonLdString, pageOg } from "@/lib/seo";

export const revalidate = 86400;

const path = "/herramientas/traductor-excel-dax-sql";
const title = "Traductor de fórmulas Excel español a inglés | ProgramBI";
const description =
  "Traduce fórmulas de Excel entre español e inglés (BUSCARV/VLOOKUP, SI.ERROR/IFERROR), ajusta separadores ; y , y formatea código DAX y SQL gratis.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Herramienta gratis · Excel, DAX y SQL",
  tags: ["Excel ES ↔ EN", "DAX", "SQL"],
  alt: "Traductor de fórmulas Excel español a inglés y formateador DAX/SQL — ProgramBI",
});

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(path) },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    type: "website",
    images: share.images,
  },
  twitter: share.twitter,
};

const FAQS = [
  {
    q: "¿Por qué mi Excel muestra el error #¿NOMBRE? o #NAME??",
    a: "Ocurre cuando pegas una fórmula escrita en otro idioma (por ejemplo VLOOKUP en un Excel en español o BUSCARV en uno en inglés). Al traducir el nombre de la función y sus argumentos lógicos (VERDADERO/TRUE, FALSO/FALSE) el error desaparece.",
  },
  {
    q: "¿Cómo cambio el separador de punto y coma (;) a coma (,)?",
    a: "El traductor cambia automáticamente ';' por ',' al pasar de español a inglés y viceversa. Si tu computador usa una configuración regional distinta, puedes forzar el separador en el selector superior o ajustarlo en la configuración regional del sistema operativo.",
  },
  {
    q: "¿El traductor cambia los nombres de hojas, tablas o columnas?",
    a: "No. El analizador protege textos entre comillas, nombres de hoja (Ventas! o 'Ventas 2026'!), referencias de tabla/columna ([Columna]) y referencias externas ([Libro.xlsx]Hoja1!A1).",
  },
  {
    q: "¿Funciona con BUSCARX y las funciones de matrices dinámicas?",
    a: "Sí. Incluye más de 115 equivalencias oficiales de Microsoft, entre ellas BUSCARX/XLOOKUP, FILTRAR/FILTER, UNICOS/UNIQUE, ORDENAR/SORT, LET, LAMBDA, MAP, REDUCE, SCAN, BYROW y BYCOL.",
  },
  {
    q: "¿Mis fórmulas o consultas SQL se envían a algún servidor?",
    a: "No. La traducción de Excel y el formateo de DAX y SQL ocurren 100% en tu navegador.",
  },
] as const;

const ERRORES_COMUNES = [
  {
    titulo: "#¿NOMBRE? / #NAME?",
    texto:
      "Aparece al usar una función en el idioma equivocado o al olvidar la coma o punto en el nombre (por ejemplo SUMARSI en vez de SUMAR.SI).",
  },
  {
    titulo: "Separador ';' vs ','",
    texto:
      "En Excel en español (Chile y gran parte de LatAm) los argumentos suelen separarse con ';'. En inglés se usa ','.",
  },
  {
    titulo: "BUSCARV sin coincidencia exacta",
    texto:
      "Si omites el cuarto argumento (FALSO / FALSE), BUSCARV busca una coincidencia aproximada y devuelve datos incorrectos si la tabla no está ordenada.",
  },
  {
    titulo: "Decimales con coma al importar CSV",
    texto:
      "En criterios como \">=1000,5\" o constantes numéricas, el separador decimal debe coincidir con tu idioma de Excel.",
  },
] as const;

export default function TraductorExcelDaxSqlPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Traductor de fórmulas Excel (ES ↔ EN) y formateador DAX/SQL",
        url: absoluteUrl(path),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "es",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
          name: "ProgramBI",
          url: SITE_URL,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Herramientas", path: "/herramientas" },
        { name: "Traductor de fórmulas Excel", path },
      ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <div className="bg-canvas text-ink">
        <div className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-6 lg:px-8">
          <nav aria-label="Ruta de navegación" className="text-[13px] text-mute">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="no-underline hover:text-ink">
                  Inicio
                </Link>
              </li>
              <li aria-hidden className="text-faint">
                ›
              </li>
              <li>
                <Link href="/herramientas" className="no-underline hover:text-ink">
                  Herramientas
                </Link>
              </li>
              <li aria-hidden className="text-faint">
                ›
              </li>
              <li aria-current="page" className="font-medium text-ink">
                Traductor de fórmulas Excel
              </li>
            </ol>
          </nav>
        </div>

        <header className="mx-auto max-w-[1400px] px-4 pb-6 pt-5 sm:px-6 lg:px-8">
          <h1 className="max-w-[34ch] text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
            Traductor de fórmulas Excel: español ↔ inglés, y formateador de DAX y SQL
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
            Convierte funciones y separadores al instante, ordena medidas DAX y formatea consultas
            SQL directamente en tu navegador.
          </p>
        </header>

        <main className="mx-auto max-w-[1400px] space-y-12 px-4 pb-20 sm:px-6 lg:px-8">
          <TraductorExcelDaxSqlClient />

          <LeadMagnetInline
            recurso={RECURSO_TRADUCTOR_EXCEL}
            pagePath={path}
            titulo="Recibe la guía rápida de fórmulas y ejercicios de Excel"
            descripcion="Te enviamos material práctico con ejercicios reales de BUSCARX, SUMAR.SI.CONJUNTO y fórmulas condicionales para practicar."
            botonLabel="Recibir guía"
          />

          {/* Errores comunes */}
          <section aria-labelledby="titulo-errores-comunes" className="space-y-4">
            <h2 id="titulo-errores-comunes" className="text-2xl font-bold tracking-tight text-ink">
              Errores comunes al traducir fórmulas
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {ERRORES_COMUNES.map((err) => (
                <article key={err.titulo} className="rounded-xl border border-line bg-paper p-5">
                  <h3 className="font-mono text-sm font-semibold text-ink">{err.titulo}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mute">{err.texto}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Tabla SSR completa */}
          <section aria-labelledby="titulo-equivalencias" className="space-y-4">
            <div>
              <h2 id="titulo-equivalencias" className="text-2xl font-bold tracking-tight text-ink">
                Tabla completa de equivalencias Excel (ES ↔ EN)
              </h2>
              <p className="mt-1 text-sm text-mute">
                {EXCEL_FUNCTIONS_MAP.length} funciones oficiales de Microsoft organizadas por
                categoría. Busca o filtra para encontrar tu función.
              </p>
            </div>
            <TablaEquivalenciasExcel />
          </section>

          {/* FAQs */}
          <section aria-labelledby="titulo-faqs-traductor" className="space-y-4">
            <h2 id="titulo-faqs-traductor" className="text-2xl font-bold tracking-tight text-ink">
              Preguntas frecuentes
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {FAQS.map((faq) => (
                <article key={faq.q} className="rounded-xl border border-line bg-paper p-5">
                  <h3 className="text-sm font-semibold text-ink">{faq.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{faq.a}</p>
                </article>
              ))}
            </div>
          </section>

          <CtaContextualHerramienta
            herramienta="traductor-excel"
            pagePath={path}
            titulo="¿Quieres dominar Excel, Power BI y SQL con casos reales?"
            descripcion="Aprende a construir reportes automáticos, medidas DAX y consultas limpias con clases en vivo."
            cursos={[
              { slug: "excel", href: "/cursos/excel", label: "Excel: temario y precios", destacado: true },
              { slug: "power-bi", href: "/cursos/power-bi", label: "Power BI: temario y precios" },
            ]}
            cursoWhatsapp="Excel y Power BI"
          />

          {/* Recursos relacionados */}
          <nav aria-label="Recursos relacionados" className="border-t border-line pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">
              Recursos relacionados
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
              <Link href="/herramientas/excel-a-dax" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Conversor Excel a DAX →
              </Link>
              <Link href="/herramientas/generador-datasets" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Generador de datasets de LatAm →
              </Link>
              <Link href="/guias/buscarv-y-buscarx-en-excel" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Guía BUSCARV y BUSCARX
              </Link>
              <Link href="/guias/formulas-de-excel-mas-usadas" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Fórmulas de Excel más usadas
              </Link>
              <Link href="/guias/sumar-si-conjunto-excel-ventas" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                SUMAR.SI.CONJUNTO en ventas
              </Link>
              <Link href="/plantillas/guia-practica-dax-ejercicios" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Guía práctica DAX con ejercicios
              </Link>
            </div>
          </nav>
        </main>
      </div>
    </>
  );
}
