import type { Metadata } from "next";
import Link from "next/link";
import GuiaCursoLateral from "@/components/guias/GuiaCursoLateral";
import MatrizDecisionHerramientas from "@/components/guias/MatrizDecisionHerramientas";
import {
  GuiaBreadcrumbs,
  GuiaFaqList,
  GuiaReadingProgress,
  GuiaScope,
  GuiaVisualBadge,
} from "@/components/guias/GuiaEditorialPrimitives";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ISO_CHILE } from "@/config/paises";
import { miembroPorCurso } from "@/lib/data/equipo";
import { proximoInicioDeCurso } from "@/lib/guias/inicio";
import {
  ORG_ID,
  WEBSITE_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
  pageOg,
} from "@/lib/seo";
import { getPersonaJsonLd, idPersona } from "@/lib/seo/course-jsonld";
import { getActivePromotions } from "@/lib/supabase/comunidad-ai";

export const revalidate = 86400;

const path = "/guias/power-bi-vs-excel-vs-sql-por-donde-empezar";
const title = "Power BI vs Excel vs SQL: por dónde empezar | ProgramBI";
const description =
  "Matriz de decisión para elegir por dónde empezar entre Excel, SQL y Power BI según tu rol y objetivo laboral, con una ruta de aprendizaje sugerida.";

const share = pageOg({
  title: "Power BI vs Excel vs SQL: por dónde empezar",
  description,
  path,
  kicker: "Matriz de decisión",
  tags: ["Excel", "SQL", "Power BI", "Ruta de datos"],
  alt: title,
});

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(path) },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    type: "article",
    locale: "es_CL",
    siteName: "ProgramBI",
    images: share.images,
  },
  twitter: share.twitter,
  robots: { index: true, follow: true },
};

const TABLA_HERRAMIENTAS = [
  {
    criterio: "Para qué sirve mejor",
    excel: "Análisis rápido, cierres financieros, presupuestos, plantillas y modelos ad-hoc.",
    sql: "Extraer, filtrar, cruzar y auditar datos directamente desde bases relacionales.",
    powerBi: "Modelar múltiples fuentes y publicar dashboards interactivos que se actualizan solos.",
  },
  {
    criterio: "Tipo de datos y volumen",
    excel: "Archivos individuales pequeños o medianos; se vuelve lento con cientos de miles de filas.",
    sql: "Millones de registros estructurados en tablas de ERP, CRM o data warehouses.",
    powerBi: "Datos medianos y grandes combinando archivos, bases SQL y servicios en la nube.",
  },
  {
    criterio: "Curva de aprendizaje",
    excel: "Baja al inicio; intermedia al dominar búsquedas, tablas dinámicas y Power Query.",
    sql: "Moderada: sintaxis legible, pero exige rigor lógico en JOINs, nulos y window functions.",
    powerBi: "Moderada: rápido para gráficos básicos; exigente al aprender modelo estrella y DAX.",
  },
  {
    criterio: "Salida laboral típica en LatAm",
    excel: "Estándar transversal en finanzas, control de gestión, RR. HH., ventas y operaciones.",
    sql: "Requisito frecuente en vacantes de Analista de Datos, BI y áreas técnicas de negocio.",
    powerBi: "Muy pedido en roles de Business Intelligence, control de gestión y reportería ejecutiva.",
  },
  {
    criterio: "Cómo se integran entre sí",
    excel: "Consume vistas exportadas de SQL o se conecta a modelos publicados en Power BI.",
    sql: "Alimenta de forma limpia y rápida tanto a Excel como a los modelos de Power BI.",
    powerBi: "Se conecta a Excel y SQL para unificar datos en un solo tablero compartido.",
  },
];

const FAQS = [
  {
    q: "¿Puedo aprender Power BI sin saber Excel ni SQL?",
    a: "Sí, puedes empezar con visualizaciones y Power Query. Sin embargo, entender tablas, filtros y relaciones básicas facilita mucho dar el salto a DAX y a proyectos reales.",
  },
  {
    q: "¿Qué herramienta pesa más en una entrevista de Analista de Datos?",
    a: "Suele depender de la empresa, pero SQL aparece como filtro técnico en la mayoría de los procesos, seguido por Power BI (o una herramienta de BI equivalente) y Excel para análisis rápidos.",
  },
  {
    q: "¿Excel va a desaparecer por Power BI?",
    a: "No. Se complementan: Excel sigue siendo ideal para cálculos puntuales, presupuestos y revisiones rápidas; Power BI resuelve reportería recurrente, gobernanza y dashboards compartidos.",
  },
  {
    q: "¿Cuánto tiempo toma ver resultados con esta ruta?",
    a: "Algunas semanas practicando con casos reales bastan para resolver reportes más ordenados en la primera herramienta. Consolidar las tres lleva varios meses de práctica constante.",
  },
  {
    q: "¿Dónde puedo revisar referencias salariales del rol en Chile?",
    a: "En nuestra página de sueldos de analista de datos en Chile publicamos rangos referenciales por nivel y herramientas, separados de esta comparativa técnica.",
  },
];

export default async function PowerBiVsExcelVsSqlPage() {
  const [inicio, promotions] = await Promise.all([
    proximoInicioDeCurso("power-bi"),
    getActivePromotions(),
  ]);
  const instructor = miembroPorCurso("power-bi");
  const canonical = absoluteUrl(path);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${canonical}#article`,
        headline:
          "Power BI vs Excel vs SQL: por dónde empezar según tu rol y objetivo",
        description,
        datePublished: "2026-12-20",
        dateModified: "2026-12-20",
        inLanguage: "es-CL",
        articleSection: "Guías comparativas",
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonical,
          isPartOf: { "@id": WEBSITE_ID },
          breadcrumb: { "@id": `${canonical}#breadcrumb` },
        },
        author: getPersonaJsonLd(instructor),
        reviewedBy: { "@id": idPersona(instructor.slug) },
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Guías", path: "/guias" },
        { name: "Power BI vs Excel vs SQL", path },
      ]),
    ],
  };

  return (
    <GuiaScope>
      <GuiaReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <article className="pb-24 pt-8 lg:pb-20 lg:pt-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="lg:grid lg:grid-cols-[336px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[376px_minmax(0,1fr)] xl:gap-14">
            <div className="min-w-0 max-w-[900px] lg:col-start-2 lg:row-start-1">
              <header className="mb-5">
                <GuiaBreadcrumbs
                  items={[
                    { label: "Inicio", href: "/" },
                    { label: "Guías", href: "/guias" },
                    { label: "Power BI vs Excel vs SQL" },
                  ]}
                />
                <h1 className="mt-4 text-[clamp(1.75rem,3vw,2.45rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--g-ink)]">
                  Power BI vs Excel vs SQL: por dónde empezar según tu rol y objetivo
                </h1>
                <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-[var(--g-muted)] sm:text-base">
                  No compiten entre sí: cumplen funciones distintas en el mismo flujo de datos.
                  Usa la matriz para elegir tu primer paso y revisa la tabla comparativa completa.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <GuiaVisualBadge tone="accent">Matriz interactiva</GuiaVisualBadge>
                  <GuiaVisualBadge tone="neutral">6 min de lectura</GuiaVisualBadge>
                  <GuiaVisualBadge tone="neutral">Actualizado 20 dic 2026</GuiaVisualBadge>
                </div>
              </header>

              {/* Matriz interactiva arriba del pliegue */}
              <MatrizDecisionHerramientas />

              {/* Tabla comparativa SSR completa */}
              <section aria-labelledby="tabla-tres-herramientas" className="mt-10">
                <h2
                  id="tabla-tres-herramientas"
                  className="text-xl font-bold tracking-tight text-[var(--g-ink)]"
                >
                  Comparativa directa: Excel vs SQL vs Power BI
                </h2>
                <p className="mt-1.5 text-sm text-[var(--g-muted)]">
                  Si buscas únicamente la comparación entre dos herramientas, revisa también la guía{" "}
                  <Link
                    href="/guias/power-bi-vs-excel"
                    className="font-medium text-[var(--g-accent)] underline underline-offset-4 hover:opacity-80"
                  >
                    Power BI vs Excel
                  </Link>
                  .
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] shadow-[var(--g-card-shadow)]">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[var(--g-border)] hover:bg-transparent">
                        <TableHead className="w-[22%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Criterio
                        </TableHead>
                        <TableHead className="w-[26%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Excel
                        </TableHead>
                        <TableHead className="w-[26%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          SQL
                        </TableHead>
                        <TableHead className="w-[26%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Power BI
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {TABLA_HERRAMIENTAS.map((row) => (
                        <TableRow key={row.criterio} className="border-[var(--g-border)]">
                          <TableCell className="align-top px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                            {row.criterio}
                          </TableCell>
                          <TableCell className="align-top px-4 py-3 text-xs leading-relaxed text-[var(--g-muted)]">
                            {row.excel}
                          </TableCell>
                          <TableCell className="align-top px-4 py-3 text-xs leading-relaxed text-[var(--g-muted)]">
                            {row.sql}
                          </TableCell>
                          <TableCell className="align-top px-4 py-3 text-xs leading-relaxed text-[var(--g-muted)]">
                            {row.powerBi}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <p className="mt-3 text-xs text-[var(--g-muted)]">
                  Para rangos salariales referenciales en Chile según herramienta y experiencia,
                  consulta{" "}
                  <Link
                    href="/sueldos-analista-datos-chile"
                    className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                  >
                    sueldos de analista de datos en Chile
                  </Link>
                  .
                </p>
              </section>

              {/* Ruta sugerida en 3 etapas cualitativas */}
              <section aria-labelledby="ruta-3-etapas" className="mt-10">
                <h2
                  id="ruta-3-etapas"
                  className="text-xl font-bold tracking-tight text-[var(--g-ink)]"
                >
                  Ruta sugerida en 3 etapas
                </h2>
                <p className="mt-1.5 text-sm text-[var(--g-muted)]">
                  Tiempos orientativos según dedicación: prioriza terminar casos reales antes de
                  pasar al siguiente nivel.
                </p>

                <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <li className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                    <p className="font-mono text-xs font-semibold text-[var(--g-subtle)]">
                      Etapa 1
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[var(--g-ink)]">
                      Base tabular y limpieza
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--g-muted)]">
                      Algunas semanas practicando búsquedas exactas, resúmenes condicionales,
                      tablas dinámicas y control de errores sobre planillas reales.
                    </p>
                    <Link
                      href="/cursos/excel"
                      className="mt-3 inline-block text-xs font-semibold text-[var(--g-accent)] underline underline-offset-4"
                    >
                      Ver curso de Excel
                    </Link>
                  </li>

                  <li className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                    <p className="font-mono text-xs font-semibold text-[var(--g-subtle)]">
                      Etapa 2
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[var(--g-ink)]">
                      Extracción y cruces con SQL
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--g-muted)]">
                      Algunas semanas dominando filtros, agregaciones, LEFT JOIN con nulos,
                      subconsultas, CTE y funciones de ventana para consultar bases directas.
                    </p>
                    <Link
                      href="/cursos/sql-server"
                      className="mt-3 inline-block text-xs font-semibold text-[var(--g-accent)] underline underline-offset-4"
                    >
                      Ver curso de SQL Server
                    </Link>
                  </li>

                  <li className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                    <p className="font-mono text-xs font-semibold text-[var(--g-subtle)]">
                      Etapa 3
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[var(--g-ink)]">
                      Modelo estrella y tableros
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--g-muted)]">
                      Semanas integrando fuentes con Power Query, modelado relacional, medidas DAX
                      y publicación de dashboards claros para negocio.
                    </p>
                    <Link
                      href="/cursos/power-bi"
                      className="mt-3 inline-block text-xs font-semibold text-[var(--g-accent)] underline underline-offset-4"
                    >
                      Ver curso de Power BI
                    </Link>
                  </li>
                </ol>
              </section>

              {/* Recursos relacionados */}
              <section className="mt-10 rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                <h2 className="text-sm font-semibold text-[var(--g-ink)]">
                  Enlaces útiles para seguir
                </h2>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <li>
                    <Link
                      href="/herramientas/prueba-tecnica-datos"
                      className="font-medium text-[var(--g-accent)] underline underline-offset-4 hover:opacity-80"
                    >
                      Prueba técnica de Analista de Datos
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/herramientas/practicar-sql"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Practicar SQL gratis en el navegador
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/test-nivel"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Test de nivel por herramienta
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/guias/power-bi-vs-excel"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Power BI vs Excel
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/cursos/analisis-de-datos"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Programa de Análisis de Datos
                    </Link>
                  </li>
                </ul>
              </section>

              <GuiaFaqList
                items={FAQS.map((f) => ({ question: f.q, answer: f.a }))}
                heading="Preguntas frecuentes"
                className="mt-10"
              />
            </div>

            <div className="mt-10 lg:col-start-1 lg:row-start-1 lg:mt-0">
              <GuiaCursoLateral
                iso={ISO_CHILE}
                course="power-bi"
                inicio={inicio}
                promotions={promotions}
                guiaSlug="power-bi-vs-excel-vs-sql-por-donde-empezar"
              />
            </div>
          </div>
        </div>
      </article>
    </GuiaScope>
  );
}
