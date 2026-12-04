import type { Metadata } from "next";
import EmpresasClient from "./EmpresasClient";
import BloqueLocalPais from "@/components/paises/BloqueLocalPais";
import BloqueLocalContenido from "@/components/paises/BloqueLocalContenido";
import { ogImageUrl } from "@/lib/og/url";
import { SITE_URL, absoluteUrl, jsonLdString, twitterShare } from "@/lib/seo";
import { PAGE_SEO } from "@/lib/seo/money";
import { EMPRESAS_FAQS } from "@/lib/data/empresas-faqs";
import { getPais, normalizarPais } from "@/config/paises";
import { hreflangDe, rutaLocal } from "@/lib/paises/rutas";
import { localizarMercado } from "@/lib/paises/precios";
import { getBloqueLocal } from "@/lib/data/contenido-paises";
import { FAQS_EMPRESAS_US, ISO_EMPRESAS_US } from "@/lib/data/empresas-us";
import { FAQS_EMPRESAS_ES, ISO_EMPRESAS_ES } from "@/lib/data/empresas-es";

// ISR: la página no lee searchParams en el servidor. `?curso=` y `?nivel=`
// se resuelven en cliente dentro del formulario (EmpresasContactForm), así el
// HTML del servidor es único y cacheable.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.empresas.title },
  description: PAGE_SEO.empresas.description,
  alternates: {
    canonical: absoluteUrl("/empresas"),
    languages: hreflangDe("/empresas"),
  },
  openGraph: {
    title: PAGE_SEO.empresas.title,
    description: PAGE_SEO.empresas.description,
    url: absoluteUrl("/empresas"),
    type: "website",
    images: [
      {
        url: ogImageUrl({
          kicker: "Para empresas",
          title: "De Excel a Power BI en tu empresa.",
          description:
            "Adopción de BI in-company: Power BI, SQL y Python con los datos de la empresa. En vivo, con factura.",
          tags: ["Capacitación", "Power BI", "In-company"],
          path: "empresas",
        }),
        width: 1200,
        height: 630,
        alt: "Capacitación en Power BI, Excel e IA para empresas en Chile | ProgramBI",
      },
    ],
  },
  twitter: twitterShare(
    PAGE_SEO.empresas.title,
    PAGE_SEO.empresas.description,
    ogImageUrl({
      kicker: "Para empresas",
      title: "De Excel a Power BI en tu empresa.",
      description:
        "Adopción de BI in-company: Power BI, SQL y Python con los datos de la empresa. En vivo, con factura.",
      tags: ["Capacitación", "Power BI", "In-company"],
      path: "empresas",
    })
  ),
};

const OFFER_CATALOG_TRACKS = [
  {
    name: "Capacitación Power BI in-company",
    slug: "power-bi",
    description: "Modelado estrella, Power Query, DAX y tableros ejecutivos con los datos de la empresa.",
  },
  {
    name: "Excel y Power Query para empresas",
    slug: "excel",
    description: "Automatización de planillas operativas, tablas dinámicas y consolidación sin errores manuales.",
  },
  {
    name: "SQL Server para equipos de negocio",
    slug: "sql-server",
    description: "Consultas SQL directas al ERP y bases corporativas para autonomía del área sin esperar a TI.",
  },
  {
    name: "Python y automatización de reportes",
    slug: "python",
    description: "Limpieza de datos, cruces masivos y generación reproducible de reportes en Python.",
  },
  {
    name: "IA Generativa, Copilot y ChatGPT corporativo",
    slug: "ia-productividad",
    description: "Uso práctico y seguro de IA en correos, documentos, análisis y flujos diarios de trabajo.",
  },
  {
    name: "Ruta completa de Análisis de Datos in-company",
    slug: "analisis-de-datos",
    description: "Programa integral con SQL, Power BI y Python para formar un área completa desde cero.",
  },
];

export default async function EmpresasPage({
  params,
}: {
  params: Promise<{ pais?: string }>;
}) {
  const pais = normalizarPais((await params).pais);
  const infoPais = getPais(pais);
  const bloque = getBloqueLocal(pais);
  const esUs = pais === ISO_EMPRESAS_US;
  const esEs = pais === ISO_EMPRESAS_ES;
  const pagePath = pais === "cl" ? "/empresas" : rutaLocal(pais, "/empresas");
  const pageUrl = absoluteUrl(pagePath);
  const homeUrl = absoluteUrl(pais === "cl" ? "/" : rutaLocal(pais, "/"));

  const serviceDescription = esUs
    ? "Capacitación in-company en español de Power BI, Excel, SQL, Python e IA para equipos de empresas en Estados Unidos: en vivo, con los datos de la empresa y factura o recibo en USD."
    : esEs
      ? "Formación in-company en Power BI, Excel, SQL, Python e IA para empresas en España: en directo en horario laboral (CET/CEST), con vuestros datos y factura internacional en USD (no bonificable por FUNDAE)."
      : localizarMercado(
          "Adopción de Power BI en empresas de Chile: de Excel a tableros, con SQL, Python y automatización. Programas in-company en vivo, con los datos de la empresa y factura corporativa.",
          pais
        );

  const breadcrumbJsonLd = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `Empresas (${infoPais.nombre})`,
        item: pageUrl,
      },
    ],
  };

  const webPageJsonLd = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: `Capacitación in-company en Power BI, Excel e IA para empresas en ${infoPais.nombre}`,
    description: serviceDescription,
    inLanguage: infoPais.idioma,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  };

  const serviceJsonLd = {
    "@type": "Service",
    name: "Adopción de Power BI y capacitación in-company",
    provider: {
      "@type": "Organization",
      name: "ProgramBI SPA",
      url: SITE_URL,
      "@id": `${SITE_URL}/#organization`,
    },
    serviceType: "Corporate training in Power BI, SQL, Python and automation",
    areaServed:
      pais === "cl"
        ? [
            { "@type": "Country", name: "Chile" },
            { "@type": "Country", name: "Colombia" },
            { "@type": "Country", name: "México" },
            { "@type": "Country", name: "Perú" },
          ]
        : esEs
          ? [{ "@type": "Country", name: "España" }]
          : [{ "@type": "Country", name: localizarMercado("Chile", pais) }],
    ...(esUs || esEs ? { availableLanguage: "Spanish" } : {}),
    description: serviceDescription,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Programas de capacitación in-company ProgramBI",
      itemListElement: OFFER_CATALOG_TRACKS.map((track) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: track.name,
          description: track.description,
          url: absoluteUrl(
            `${pais === "cl" ? "" : `/${pais}`}/cursos/${track.slug}?para=empresas`
          ),
        },
      })),
    },
  };

  // Mismo texto que el bloque visible de /empresas (components/empresas/empresas-faq.tsx).
  const faqsJsonLd = esUs ? FAQS_EMPRESAS_US : esEs ? FAQS_EMPRESAS_ES : EMPRESAS_FAQS;
  const faqJsonLd = {
    "@type": "FAQPage",
    mainEntity: faqsJsonLd.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [breadcrumbJsonLd, webPageJsonLd, serviceJsonLd, faqJsonLd],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <EmpresasClient paisNombre={infoPais.nombre} iso={pais} />
      {bloque ? (
        <BloqueLocalPais iso={pais} bloque={bloque} contexto="empresas" conEnlaces />
      ) : null}
      <BloqueLocalContenido iso={pais} ruta="empresas" conFaqJsonLd={false} />
      {pais !== "cl" ? (
        <p className="mx-auto max-w-[1400px] px-4 pb-10 text-sm text-mute sm:px-6">
          {`Capacitación in-company en vivo para equipos de ${infoPais.nombre}, con los datos de tu empresa y factura corporativa.`}
        </p>
      ) : null}
    </>
  );
}
