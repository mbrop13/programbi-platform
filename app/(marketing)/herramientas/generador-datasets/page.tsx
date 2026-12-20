import type { Metadata } from "next";
import Link from "next/link";
import { GeneradorDatasetsClient } from "@/components/herramientas/GeneradorDatasetsClient";
import { SITE_URL, absoluteUrl, breadcrumbJsonLd, jsonLdString, pageOg } from "@/lib/seo";

export const revalidate = 86400;

const path = "/herramientas/generador-datasets";
const title = "Generador de datasets de práctica de LatAm | ProgramBI";
const description =
  "Genera datasets sintéticos de ventas, ecommerce, RRHH, finanzas o inventario para Chile, México, Colombia, Perú o Argentina. Descarga en CSV o Excel.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Herramienta gratis · Datos de práctica",
  tags: ["CSV", "Excel", "Power Query", "LatAm"],
  alt: "Generador de datasets sintéticos de práctica de LatAm — ProgramBI",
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

const IDEAS_PRACTICA = [
  {
    herramienta: "Excel",
    ejercicio:
      "Crea una tabla dinámica de ventas totales por región y categoría, y agrega una segmentación por medio de pago.",
  },
  {
    herramienta: "Power Query",
    ejercicio:
      "Activa el modo datos sucios (intensidad Media), elimina duplicados, recorta espacios, corrige fechas mixtas y convierte precios a número.",
  },
  {
    herramienta: "Power BI / DAX",
    ejercicio:
      "Modela una tabla calendario y calcula una medida de ticket promedio usando DIVIDE(SUM(monto_total), DISTINCTCOUNT(id_venta)).",
  },
  {
    herramienta: "SQL",
    ejercicio:
      "Carga el CSV en SQL Server o DuckDB y obtén el top 3 de productos con mayor venta por ciudad usando RANK() OVER (PARTITION BY ...).",
  },
  {
    herramienta: "Finanzas",
    ejercicio:
      "Usa el dominio Finanzas / Gastos para calcular el flujo neto mensual (ingresos − egresos) y detectar movimientos vencidos.",
  },
  {
    herramienta: "Inventario",
    ejercicio:
      "Filtra los SKU cuyo stock_final sea menor al stock_minimo para construir una alerta de reposición por bodega.",
  },
] as const;

const FAQS = [
  {
    q: "¿Los datos corresponden a personas o empresas reales?",
    a: "No. Todos los registros son sintéticos y se generan al azar en tu navegador con fines educativos y de práctica.",
  },
  {
    q: "¿Necesito dejar mi correo para descargar el CSV o Excel?",
    a: "No. Cualquier dataset de hasta 5.000 filas se descarga gratis e inmediatamente en CSV o XLSX sin pedir correo ni registro.",
  },
  {
    q: "¿Cómo hago para que dos personas obtengan exactamente el mismo dataset?",
    a: "Compartan el mismo país, dominio, cantidad de filas, rango de fechas y número de semilla. El generador es determinista.",
  },
  {
    q: "¿Qué separador CSV debo elegir para Excel en español?",
    a: "El archivo siempre se exporta en UTF-8 con BOM para que las tildes y la ñ se vean bien. Si tu Excel abre todo en una sola columna, elige el separador punto y coma (;).",
  },
  {
    q: "¿Qué incluye el archivo Excel (.xlsx)?",
    a: "Dos hojas: 'datos' (con encabezado en negrita, primera fila fija y autofiltro) y 'diccionario' (con el tipo, descripción y ejemplo de cada columna).",
  },
] as const;

export default function GeneradorDatasetsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Generador de datasets de práctica de LatAm",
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
        { name: "Generador de datasets", path },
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
                Generador de datasets
              </li>
            </ol>
          </nav>
        </div>

        <header className="mx-auto max-w-[1400px] px-4 pb-6 pt-5 sm:px-6 lg:px-8">
          <h1 className="max-w-[34ch] text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
            Generador de datasets de práctica de LatAm (CSV y Excel)
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
            Crea datos sintéticos realistas con moneda y geografía de Chile, México, Colombia, Perú
            o Argentina. Activa el modo sucio para practicar Power Query.
          </p>
        </header>

        <main className="mx-auto max-w-[1400px] space-y-12 px-4 pb-20 sm:px-6 lg:px-8">
          <GeneradorDatasetsClient />

          {/* Ideas para practicar */}
          <section aria-labelledby="titulo-ideas-practica" className="space-y-4">
            <h2 id="titulo-ideas-practica" className="text-2xl font-bold tracking-tight text-ink">
              Ideas para practicar
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {IDEAS_PRACTICA.map((idea) => (
                <article key={idea.ejercicio} className="rounded-xl border border-line bg-paper p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    {idea.herramienta}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{idea.ejercicio}</p>
                </article>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section aria-labelledby="titulo-faqs-generador" className="space-y-4">
            <h2 id="titulo-faqs-generador" className="text-2xl font-bold tracking-tight text-ink">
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

          {/* Recursos relacionados */}
          <nav aria-label="Recursos relacionados" className="border-t border-line pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">
              Recursos relacionados
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
              <Link href="/herramientas/traductor-excel-dax-sql" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Traductor Excel ES ↔ EN y formateador DAX/SQL →
              </Link>
              <Link href="/plantillas" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Plantillas descargables →
              </Link>
              <Link href="/guias/automatizar-excel-con-power-query" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Automatizar Excel con Power Query
              </Link>
              <Link href="/guias/tabla-dinamica-en-excel" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Tabla dinámica en Excel
              </Link>
              <Link href="/datos/codigo" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Código abierto de ProgramBI
              </Link>
            </div>
          </nav>
        </main>
      </div>
    </>
  );
}
