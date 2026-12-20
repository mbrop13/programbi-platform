import type { Metadata } from "next";
import Link from "next/link";
import { HerramientasHubGrid } from "@/components/herramientas/HerramientasHubGrid";
import { HERRAMIENTAS_CATALOGO } from "@/lib/data/herramientas";
import { ORG_ID, WEBSITE_ID, absoluteUrl, breadcrumbJsonLd, jsonLdString, pageOg } from "@/lib/seo";

export const revalidate = 86400;

const path = "/herramientas";
const title = "Herramientas gratis de Power BI, Excel y SQL | ProgramBI";
const description =
  "Traductor Excel ES↔EN, formateador DAX/SQL, generador de datasets de LatAm, conversor Excel a DAX, simulador PL-300, plantillas y calculadoras gratis.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Herramientas gratuitas",
  tags: ["Excel ES↔EN", "Datasets LatAm", "DAX / SQL", "PL-300"],
  alt: "Herramientas gratuitas de Power BI, Excel, SQL y análisis de datos — ProgramBI",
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
};

export default function HerramientasPage() {
  const canonical = absoluteUrl(path);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#webpage`,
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
        name: "Herramientas gratuitas de ProgramBI",
        numberOfItems: HERRAMIENTAS_CATALOGO.length,
        itemListElement: HERRAMIENTAS_CATALOGO.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(tool.href),
          name: tool.title,
        })),
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Herramientas", path },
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
        <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-8">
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
                Herramientas
              </li>
            </ol>
          </nav>
        </div>

        <header className="mx-auto max-w-[1400px] px-4 pb-10 pt-8 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
            Recursos interactivos gratuitos
          </p>
          <h1 className="mt-4 max-w-[26ch] text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Herramientas gratis de Power BI, Excel y SQL
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute sm:text-lg">
            Utilidades prácticas creadas por ProgramBI para traducir fórmulas, formatear código DAX
            y SQL, generar datasets de práctica de LatAm, preparar el examen PL-300 y descargar
            plantillas.
          </p>
        </header>

        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-8">
          <HerramientasHubGrid tools={HERRAMIENTAS_CATALOGO} />
        </section>
      </div>
    </>
  );
}
