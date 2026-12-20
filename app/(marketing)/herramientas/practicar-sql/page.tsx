import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SqlSandboxClient } from "@/components/herramientas/SqlSandboxClient";
import { NIVEL_LABELS, RETOS_SQL } from "@/lib/sql-sandbox/retos";
import { SITE_URL, absoluteUrl, breadcrumbJsonLd, jsonLdString, pageOg } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

export const revalidate = 86400;

const path = "/herramientas/practicar-sql";
const title = "Practicar SQL online gratis: 18 retos interactivos | ProgramBI";
const description =
  "Practica SQL en tu navegador con 18 retos tipo entrevista de Analista de Datos, base de ventas de LatAm, editor con corrección automática y sin registro.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Práctica interactiva · SQL",
  tags: ["18 retos", "SQLite WASM", "LatAm", "Gratis"],
  alt: "Práctica interactiva de SQL con 18 retos tipo entrevista — ProgramBI",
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
    q: "¿Necesito instalar SQL Server o algún programa?",
    a: "No. El motor SQL (sql.js / SQLite compilado a WebAssembly) y la base de datos de práctica se cargan directamente en tu navegador.",
  },
  {
    q: "¿Se guarda mi progreso si cierro la pestaña?",
    a: "Sí. Los retos resueltos, las pistas vistas y la última consulta escrita por reto se guardan en el almacenamiento local de tu navegador (localStorage), sin registro ni cuenta.",
  },
  {
    q: "¿Qué dialecto de SQL usa la práctica?",
    a: "Ejecuta SQLite, compatible con CTEs, JOINs, subconsultas correlacionadas y funciones de ventana (ROW_NUMBER, LAG, SUM OVER). Cuando un reto usa una sintaxis distinta a SQL Server (por ejemplo LIMIT vs TOP), la explicación incluye la nota correspondiente.",
  },
  {
    q: "¿Es gratis y sin paywall?",
    a: "Sí. Los 18 retos, las pistas, las soluciones y la base de datos de 18.000 ventas están abiertos sin registro ni correo.",
  },
  {
    q: "¿Mis consultas se envían a algún servidor?",
    a: "No. Todo se ejecuta en un Web Worker local en tu navegador con un límite de solo lectura y un tiempo máximo de 5 segundos por consulta.",
  },
] as const;

export default function PracticarSqlPage() {
  const waUrl = whatsappHref({
    page: path,
    intent: "curso",
    course: "SQL Server",
    country: "cl",
    customText: `Hola, vengo de ${path} y quiero pedir información de la clase gratis del curso de SQL Server.`,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Práctica interactiva de SQL: 18 retos tipo entrevista",
        url: absoluteUrl(path),
        applicationCategory: "EducationalApplication",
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
        { name: "Practicar SQL", path },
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
        <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8">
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
                Practicar SQL
              </li>
            </ol>
          </nav>
        </div>

        <header className="mx-auto max-w-[1440px] px-4 pb-5 pt-4 sm:px-6 lg:px-8">
          <h1 className="max-w-[36ch] text-2xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
            Practica SQL online: 18 retos tipo entrevista de Analista de Datos
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mute">
            Resuelve consultas reales sobre una base sintética de retail/ecommerce en LatAm (18.000
            ventas en CLP), con corrección automática y 100% en tu navegador.
          </p>
        </header>

        <main className="mx-auto max-w-[1440px] space-y-14 px-4 pb-20 sm:px-6 lg:px-8">
          <SqlSandboxClient />

          {/* Cómo funciona */}
          <section aria-labelledby="titulo-como-funciona" className="max-w-3xl space-y-3">
            <h2 id="titulo-como-funciona" className="text-2xl font-bold tracking-tight text-ink">
              Cómo funciona el entorno de práctica
            </h2>
            <p className="text-sm leading-relaxed text-mute">
              Esta herramienta carga <strong className="text-ink">sql.js</strong> (SQLite compilado
              a WebAssembly) dentro de un Web Worker local. Al abrir la página se crea una base
              relacional determinista de 5 tablas (<code className="font-mono text-xs">sucursales</code>,{" "}
              <code className="font-mono text-xs">vendedores</code>,{" "}
              <code className="font-mono text-xs">clientes</code>,{" "}
              <code className="font-mono text-xs">productos</code> y{" "}
              <code className="font-mono text-xs">ventas</code>), siempre con los mismos registros
              para que puedas retomar cualquier reto. La validación compara los datos devueltos por
              tu consulta contra la solución oficial, aceptando alias o JOINs equivalentes.
            </p>
          </section>

          {/* Índice SSR de los 18 retos */}
          <section aria-labelledby="titulo-indice-retos" className="space-y-4">
            <h2 id="titulo-indice-retos" className="text-2xl font-bold tracking-tight text-ink">
              Índice de los 18 retos SQL
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {RETOS_SQL.map((reto) => (
                <article
                  key={reto.id}
                  id={reto.id}
                  className="scroll-mt-24 rounded-xl border border-line bg-paper p-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    Reto {reto.numero} · {NIVEL_LABELS[reto.nivel]}
                  </p>
                  <h3 className="mt-1.5 text-sm font-semibold text-ink">{reto.titulo}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-mute">{reto.enunciado}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {reto.conceptos.map((c) => (
                      <span
                        key={c}
                        className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-mute"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Preguntas frecuentes */}
          <section aria-labelledby="titulo-faqs-sql" className="space-y-4">
            <h2 id="titulo-faqs-sql" className="text-2xl font-bold tracking-tight text-ink">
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

          {/* CTA contextual */}
          <section className="rounded-xl border border-line bg-paper p-6 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                  Formación en vivo · ProgramBI
                </p>
                <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  ¿Quieres practicar SQL con un profesor en vivo?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mute">
                  Revisa el <strong className="text-ink">temario y precios</strong> del curso de SQL
                  Server. Incluye <strong className="text-ink">clase gratis</strong> y{" "}
                  <strong className="text-ink">3 cuotas sin interés</strong>.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
                <Link
                  href="/cursos/sql-server"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-semibold text-white no-underline hover:opacity-90"
                >
                  <span>Temario y precios</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-wa-tracked="1"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-4 text-sm font-semibold text-ink no-underline hover:bg-wash"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Pedir clase gratis</span>
                </a>
              </div>
            </div>
          </section>

          {/* Recursos relacionados */}
          <nav aria-label="Recursos relacionados" className="border-t border-line pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">
              Recursos relacionados
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
              <Link href="/plantillas/ejercicios-sql-server-entrevistas" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Ejercicios SQL Server descargables →
              </Link>
              <Link href="/test-nivel/sql" className="font-semibold text-ink no-underline underline-offset-4 hover:underline">
                Test de nivel SQL (10 preguntas) →
              </Link>
              <Link href="/guias/consultas-sql-ejemplos" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Consultas SQL con ejemplos
              </Link>
              <Link href="/guias/ia-para-sql" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                IA para escribir SQL
              </Link>
              <Link href="/herramientas/excel-a-dax" className="font-medium text-mute no-underline underline-offset-4 hover:text-ink hover:underline">
                Conversor Excel a DAX
              </Link>
            </div>
          </nav>
        </main>
      </div>
    </>
  );
}
