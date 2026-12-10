import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ORG_ID, WEBSITE_ID, absoluteUrl, breadcrumbJsonLd, jsonLdString, pageOg } from "@/lib/seo";

export const revalidate = 86400;

const path = "/herramientas";
const title = "Herramientas gratis de Power BI, Excel y SQL | ProgramBI";
const description =
  "Conversor de fórmulas Excel a DAX, simulador PL-300, plantillas descargables, test de nivel y calculadoras de sueldos e IPC gratis en español.";

const share = pageOg({
  title,
  description,
  path,
  kicker: "Herramientas gratuitas",
  tags: ["Excel a DAX", "PL-300", "Plantillas", "Calculadoras"],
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

type ToolItem = {
  category: string;
  title: string;
  description: string;
  href: string;
  cta: string;
};

const HERRAMIENTAS: ToolItem[] = [
  {
    category: "Power BI · DAX",
    title: "Conversor de fórmulas Excel a DAX",
    description:
      "Traduce BUSCARV, SUMAR.SI.CONJUNTO, SI.ERROR y cálculos temporales de Excel a medidas DAX listas para copiar.",
    href: "/herramientas/excel-a-dax",
    cta: "Abrir conversor",
  },
  {
    category: "Certificación Microsoft",
    title: "Simulador de examen PL-300 Power BI",
    description:
      "Practica preguntas reales de certificación con puntaje, explicación paso a paso y foco por dominio.",
    href: "/simulador-pl-300",
    cta: "Practicar gratis",
  },
  {
    category: "Descargables",
    title: "Plantillas Excel, Power BI y SQL",
    description:
      "Archivos listos para trabajar dashboards, ejercicios DAX, control financiero y modelos de práctica.",
    href: "/plantillas",
    cta: "Ver plantillas",
  },
  {
    category: "Autodiagnóstico",
    title: "Test de nivel (Power BI, SQL y Excel)",
    description:
      "Evalúa tu dominio actual en menos de cinco minutos y descubre por qué módulo te conviene partir.",
    href: "/test-nivel",
    cta: "Hacer test",
  },
  {
    category: "Mercado laboral",
    title: "Calculadora de sueldos de analista de datos",
    description:
      "Consulta rangos salariales líquidos reales en Chile según rol, experiencia y herramientas que manejas.",
    href: "/sueldos-analista-datos-chile",
    cta: "Calcular sueldo",
  },
  {
    category: "Datos públicos · INE",
    title: "Calculadora de IPC e inflación Chile",
    description:
      "Reajusta sueldos, arriendos y contratos a pesos de hoy usando la serie mensual oficial del INE.",
    href: "/datos/inflacion",
    cta: "Calcular IPC",
  },
  {
    category: "Empresas · B2B",
    title: "Diagnóstico de madurez de datos",
    description:
      "Mide en tres minutos el nivel de reporte, gobierno y automatización BI de tu equipo u organización.",
    href: "/empresas/diagnostico",
    cta: "Evaluar equipo",
  },
  {
    category: "Empresas · ROI",
    title: "Calculadora de capacitación para equipos",
    description:
      "Estima horas recuperadas al mes y retorno de capacitar a tu área en Power BI, Excel o SQL.",
    href: "/empresas/calculadora-capacitacion",
    cta: "Estimar ahorro",
  },
];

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
        numberOfItems: HERRAMIENTAS.length,
        itemListElement: HERRAMIENTAS.map((tool, index) => ({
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
            Utilidades prácticas creadas por ProgramBI para convertir fórmulas, preparar la certificación
            PL-300, descargar plantillas y medir el impacto de los datos en tu carrera o equipo.
          </p>
        </header>

        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {HERRAMIENTAS.map((tool) => (
              <Link key={tool.href} href={tool.href} className="group block no-underline">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-ink/30">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                      {tool.category}
                    </p>
                    <h2 className="mt-2.5 text-lg font-semibold leading-snug tracking-tight text-ink group-hover:underline">
                      {tool.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-mute">{tool.description}</p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <span>{tool.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
