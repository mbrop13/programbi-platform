import type { Metadata } from "next";
import HeroSection from "@/components/marketing/HeroSection";
import LogoSlider from "@/components/marketing/LogoSlider";
import Programs from "@/components/marketing/Programs";
import Team from "@/components/marketing/Team";
import Quote from "@/components/marketing/Quote";
import FaqSection from "@/components/marketing/FaqSection";
import CountryContent from "@/components/marketing/CountryContent";
import BloqueLocalContenido from "@/components/paises/BloqueLocalContenido";
import HomeDeferred from "@/components/marketing/HomeDeferred";
import { ObjetivosCursos, RecursosDatos } from "@/components/marketing/EnlacesPrioritarios";
import IndicePais from "@/components/paises/IndicePais";
import BloqueLocalPais from "@/components/paises/BloqueLocalPais";
import { homeFaqs } from "@/lib/data/site";
import { getBloqueLocal, getContenidoPais } from "@/lib/data/contenido-paises";
import { courses } from "@/lib/data/courses";
import { catalogHours, publicLevelCount } from "@/lib/data/course-views";
import { getActivePromotions, getActiveSchedules } from "@/lib/supabase/comunidad-ai";
import {
  formatShortDate,
  getNearestSchedule,
  type CourseSchedule,
} from "@/lib/data/course-schedules";
import {
  DEFAULT_OG_IMAGE,
  ORG_ID,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  jsonLdString,
} from "@/lib/seo";
import { PAGE_SEO } from "@/lib/seo/money";
import { getPais, ISO_CHILE, normalizarPais } from "@/config/paises";
import { localizarMercado } from "@/lib/paises/precios";
import { hreflangDe, rutaLocal } from "@/lib/paises/rutas";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.home.title },
  description: PAGE_SEO.home.description,
  alternates: { canonical: absoluteUrl("/"), languages: hreflangDe("/") },
  openGraph: {
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    url: SITE_URL,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ pais?: string }>;
}) {
  const { pais: raw } = await params;
  const pais = normalizarPais(raw);
  const contenido = getContenidoPais(pais);
  const bloque = getBloqueLocal(pais);
  const homeUrl = absoluteUrl(rutaLocal(pais, "/"));
  const idioma = getPais(pais).idioma;
  // La FAQ del hub es la del bloque local cuando existe: así el texto visible
  // y el FAQPage JSON-LD salen de la misma lista.
  const faqs = bloque
    ? bloque.faqs
    : contenido
      ? contenido.faqs
      : homeFaqs.map((faq) => ({
          q: localizarMercado(faq.q, pais),
          a: localizarMercado(faq.a, pais),
        }));
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${homeUrl}#webpage`,
        url: homeUrl,
        name: localizarMercado(PAGE_SEO.home.title, pais),
        description: localizarMercado(PAGE_SEO.home.description, pais),
        inLanguage: idioma,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        mainEntity: { "@id": `${homeUrl}#cursos` },
      },
      {
        "@type": "ItemList",
        "@id": `${homeUrl}#cursos`,
        name: localizarMercado("Cursos de análisis de datos en vivo | ProgramBI", pais),
        numberOfItems: courses.length,
        itemListElement: courses.map((course, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: localizarMercado(course.title, pais),
          url: absoluteUrl(rutaLocal(pais, `/cursos/${course.slug}`)),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${homeUrl}#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };
  const [schedulesData, promotions] = await Promise.all([
    getActiveSchedules(),
    getActivePromotions(),
  ]);
  const schedules = schedulesData as CourseSchedule[];
  // Cohorte más cercana con fecha futura, para la pastilla del hero.
  // Se prefiere el nivel básico: es la fecha que muestra la ficha al abrirla.
  const activas = schedules.map((s) => ({ ...s, is_active: s.is_active !== false }));
  const cohorte =
    getNearestSchedule(activas.filter((s) => s.level_name === "Básico")) ??
    getNearestSchedule(activas);
  const cursoCohorte = cohorte ? courses.find((c) => c.slug === cohorte.course_slug) : undefined;
  const proximo =
    cohorte && cursoCohorte
      ? {
          fecha: formatShortDate(cohorte.start_date),
          curso: localizarMercado(cursoCohorte.title, pais),
          href: rutaLocal(pais, `/cursos/${cursoCohorte.slug}`),
        }
      : null;
  return (
    // Estilo claro de la home: fondo hueso común y secciones que aparecen al hacer scroll.
    <div className="home-claro bg-hc-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd) }} />
      <HeroSection pais={pais} contenido={contenido} proximo={proximo} schedules={schedules} promotions={promotions} />
      <LogoSlider monocromo className="border-hc-line bg-hc-bg" />
      <Programs
        schedules={schedules}
        promotions={promotions}
        catalog={courses.map((c) => ({
          slug: c.slug,
          title: c.title,
          shortDescription: c.shortDescription,
          imageUrl: c.imageUrl,
          durationHours: catalogHours(c),
          techStack: c.techStack,
          badgeLabel: c.badgeLabel,
          levelsCount: publicLevelCount(c),
        }))}
      />
      {pais === ISO_CHILE ? <ObjetivosCursos /> : null}
      {contenido ? <CountryContent contenido={contenido} /> : null}
      {bloque ? (
        <BloqueLocalPais iso={pais} bloque={bloque} contexto="hub" conEnlaces={false} />
      ) : null}
      <BloqueLocalContenido iso={pais} ruta="hub" conFaqJsonLd={false} />
      <Team />
      <Quote />
      {/* Cotización justo después de la prueba social, antes de la FAQ y de
          los bloques de enlaces: no puede quedar al fondo de la página. */}
      <HomeDeferred />
      <FaqSection
        faqs={faqs}
        titulo={contenido ? `Preguntas frecuentes en ${getPais(pais).nombre}` : undefined}
      />
      {/* Cierre de navegación: recursos para decidir (solo Chile) y el índice
          completo de fichas y guías del mercado, que no cabe en las seis
          tarjetas visibles de «Cursos». */}
      {pais === ISO_CHILE ? <RecursosDatos /> : null}
      <IndicePais pais={pais} />
    </div>
  );
}
