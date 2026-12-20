import type { Metadata } from "next";
import Link from "next/link";
import ProyectosGaleriaClient from "@/components/proyectos/ProyectosGaleriaClient";
import {
  hayProyectosDeEgresados,
  proyectosPublicados,
} from "@/lib/proyectos/egresados";
import {
  ORG_ID,
  WEBSITE_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
  pageOg,
} from "@/lib/seo";

export const revalidate = 86400;

const path = "/proyectos";
const title = "Proyectos de datos de ProgramBI: Power BI, SQL y Python";
const description =
  "Explora proyectos reales de análisis de datos hechos con Power BI, SQL, Python y Excel. Cada proyecto incluye problema de negocio, stack y fuentes públicas.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Portafolio de proyectos",
  tags: ["Power BI", "SQL", "Python", "Excel"],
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
    type: "website",
    images: share.images,
  },
  twitter: share.twitter,
  robots: { index: true, follow: true },
};

export default function ProyectosPage() {
  const proyectos = proyectosPublicados();
  const h1 = hayProyectosDeEgresados()
    ? "Proyectos de egresados de ProgramBI"
    : "Proyectos de datos de ProgramBI";
  const canonical = absoluteUrl(path);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#collection`,
        url: canonical,
        name: title,
        description,
        inLanguage: "es",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#itemlist`,
        numberOfItems: proyectos.length,
        itemListElement: proyectos.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: p.titulo,
          url: absoluteUrl(`/proyectos/${p.slug}`),
        })),
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Proyectos", path },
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
        <div className="mx-auto max-w-[1280px] px-4 pb-20 pt-8 sm:px-6 lg:px-8">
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
              <li aria-current="page" className="font-medium text-ink">
                Proyectos
              </li>
            </ol>
          </nav>

          <header className="pb-8 pt-6">
            <h1 className="max-w-[28ch] text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl">
              {h1}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
              Trabajo real construido con fuentes públicas y herramientas profesionales. Sin casos
              ficticios ni métricas inventadas.
            </p>
          </header>

          <ProyectosGaleriaClient proyectos={proyectos} />
        </div>
      </div>
    </>
  );
}
