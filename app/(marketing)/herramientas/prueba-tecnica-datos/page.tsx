import type { Metadata } from "next";
import Link from "next/link";
import PruebaTecnicaClient from "@/components/herramientas/PruebaTecnicaClient";
import {
  ORG_ID,
  WEBSITE_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
  pageOg,
} from "@/lib/seo";

export const revalidate = 86400;

const path = "/herramientas/prueba-tecnica-datos";
const title = "Prueba técnica de Analista de Datos gratis | ProgramBI";
const description =
  "Simula una prueba técnica de Analista de Datos con 15 casos de Excel, SQL y Power BI. Obtén tu diagnóstico por área y el curso recomendado, sin registro.";

const share = pageOg({
  title: "Prueba técnica de Analista de Datos",
  description,
  path,
  kicker: "Simulador gratuito",
  tags: ["Excel", "SQL", "Power BI", "DAX"],
  alt: title,
});

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: absoluteUrl(path),
  },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    type: "website",
    images: share.images,
  },
  twitter: share.twitter,
  robots: {
    index: true,
    follow: true,
  },
};

const FAQS = [
  {
    q: "¿Cuánto dura la prueba técnica y necesito registrarme?",
    a: "Son 15 casos prácticos y suele tomar entre 10 y 15 minutos. No tiene tiempo límite obligatorio ni requiere registro para ver tu diagnóstico completo o descargar el plan en PDF.",
  },
  {
    q: "¿En qué se diferencia del Test de nivel de ProgramBI?",
    a: "El Test de nivel evalúa conocimientos generales de una herramienta por separado (Excel o SQL). Esta prueba técnica combina casos prácticos con tablas, consultas y medidas de Excel, SQL y Power BI/DAX en un solo diagnóstico.",
  },
  {
    q: "¿Cómo se calcula el nivel estimado?",
    a: "Menos de 50% de aciertos corresponde a nivel Inicial; entre 50% y 79% a nivel Operativo; y 80% o más a Analista listo para entrevista.",
  },
  {
    q: "¿Qué criterio usa para recomendar un curso?",
    a: "Si tus brechas están repartidas entre las tres áreas (o si superas el 80% en todas), recomienda el programa integrador de Análisis de Datos. Si una sola área queda claramente por debajo del resto, recomienda el curso específico de esa brecha.",
  },
  {
    q: "¿Se guarda mi progreso si recargo la página?",
    a: "Sí. Tus respuestas y el tiempo transcurrido se guardan localmente en tu navegador para que no pierdas el avance al recargar.",
  },
];

export default function PruebaTecnicaDatosPage() {
  const canonical = absoluteUrl(path);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${canonical}#app`,
        name: "Prueba técnica de Analista de Datos",
        url: canonical,
        description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "All",
        inLanguage: "es",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CLP",
        },
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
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
        { name: "Prueba técnica de datos", path },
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
        <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:px-8">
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
                Prueba técnica de datos
              </li>
            </ol>
          </nav>

          <header className="pb-6 pt-6">
            <h1 className="max-w-[28ch] text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
              Prueba técnica de Analista de Datos: Excel, SQL y Power BI
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
              15 casos prácticos, 10–15 minutos, resultado al instante y sin registro.
            </p>
          </header>

          {/* Simulador arriba del pliegue */}
          <main className="pb-12">
            <PruebaTecnicaClient />
          </main>

          {/* Contexto indexable renderizado en servidor */}
          <section className="grid grid-cols-1 gap-8 border-t border-line py-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Qué evalúan los 15 casos prácticos
              </h2>
              <p className="text-sm leading-relaxed text-mute">
                Las pruebas técnicas para Analista de Datos en Latinoamérica rara vez preguntan
                definiciones teóricas. Suelen entregarte una tabla pequeña y pedirte interpretar una
                fórmula, detectar un error en un cruce o predecir el resultado de una medida.
              </p>
              <ul className="space-y-2.5 text-sm leading-relaxed text-mute">
                <li>
                  <strong className="text-ink">Excel (5 casos):</strong>{" "}
                  <code className="font-mono text-xs text-ink">SUMAR.SI.CONJUNTO</code>,{" "}
                  <code className="font-mono text-xs text-ink">BUSCARV</code> exacto vs aproximado,{" "}
                  <code className="font-mono text-xs text-ink">INDICE</code> +{" "}
                  <code className="font-mono text-xs text-ink">COINCIDIR</code>, configuración de
                  tablas dinámicas para ticket promedio y sesgo de{" "}
                  <code className="font-mono text-xs text-ink">SI.ERROR(..., 0)</code> en promedios.
                </li>
                <li>
                  <strong className="text-ink">SQL (5 casos):</strong>{" "}
                  <code className="font-mono text-xs text-ink">COUNT(*)</code> vs{" "}
                  <code className="font-mono text-xs text-ink">COUNT(col)</code> con nulos,{" "}
                  <code className="font-mono text-xs text-ink">WHERE</code> vs{" "}
                  <code className="font-mono text-xs text-ink">HAVING</code>,{" "}
                  <code className="font-mono text-xs text-ink">LEFT JOIN</code> afectado por un
                  filtro en <code className="font-mono text-xs text-ink">WHERE</code>,{" "}
                  <code className="font-mono text-xs text-ink">ROW_NUMBER() OVER (PARTITION BY ...)</code>{" "}
                  y variación mensual con <code className="font-mono text-xs text-ink">LAG</code>.
                </li>
                <li>
                  <strong className="text-ink">Power BI / DAX (5 casos):</strong> medida ponderada
                  vs columna calculada, <code className="font-mono text-xs text-ink">DIVIDE</code>{" "}
                  vs <code className="font-mono text-xs text-ink">/</code>,{" "}
                  <code className="font-mono text-xs text-ink">CALCULATE</code> con{" "}
                  <code className="font-mono text-xs text-ink">ALL</code>, sobrescritura de filtros
                  vs <code className="font-mono text-xs text-ink">KEEPFILTERS</code> y dirección del
                  filtro en modelo estrella.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6 lg:col-span-5">
              <h2 className="text-base font-semibold text-ink">
                Cortes de nivel y reglas
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
                  <dt className="font-medium text-ink">Inicial</dt>
                  <dd className="font-mono text-xs text-mute tabular-nums">
                    &lt; 50% (0–7 aciertos)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
                  <dt className="font-medium text-ink">Operativo</dt>
                  <dd className="font-mono text-xs text-mute tabular-nums">
                    50–79% (8–11 aciertos)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-medium text-ink">Analista listo para entrevista</dt>
                  <dd className="font-mono text-xs text-mute tabular-nums">
                    ≥ 80% (12–15 aciertos)
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-mute">
                ¿Aún no sabes por dónde partir? Revisa la{" "}
                <Link
                  href="/guias/power-bi-vs-excel-vs-sql-por-donde-empezar"
                  className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
                >
                  matriz de decisión Excel vs SQL vs Power BI
                </Link>
                .
              </p>
            </div>
          </section>

          {/* FAQs visibles */}
          <section className="border-t border-line py-12">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Preguntas frecuentes
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {FAQS.map((faq) => (
                <article
                  key={faq.q}
                  className="rounded-xl border border-line bg-paper p-5"
                >
                  <h3 className="text-sm font-semibold text-ink">{faq.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{faq.a}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Recursos relacionados */}
          <section className="border-t border-line pb-16 pt-8">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href="/herramientas"
                className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
              >
                Todas las herramientas
              </Link>
              <Link
                href="/test-nivel"
                className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
              >
                Test de nivel por herramienta
              </Link>
              <Link
                href="/herramientas/excel-a-dax"
                className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
              >
                Conversor Excel a DAX
              </Link>
              <Link
                href="/simulador-pl-300"
                className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
              >
                Simulador PL-300
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
