import Link from "next/link";
import { ClaseGratisFechaTexto } from "@/components/marketing/ClaseGratisFechaTexto";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { OFERTA_CLASE_GRATIS_WHATSAPP } from "@/config/flags";
import {
  AREAS_CALCULADORAS,
  ETIQUETA_AREA_CALCULADORA,
  paisesConHubCalculadoras,
  recursosCalculadorasHubPorPais,
  type RecursoCatalogo,
} from "@/config/recursos";
import { datosCursoParaGuia } from "@/lib/guias/paso-a-paso-curso";
import type { PaisGuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { SITE_URL, absoluteUrl, breadcrumbJsonLd, jsonLdString } from "@/lib/seo";

const NOMBRE_PAIS: Record<PaisGuiaPasoAPaso, string> = {
  cl: "Chile",
  mx: "México",
  co: "Colombia",
  pe: "Perú",
  ar: "Argentina",
  uy: "Uruguay",
};

export interface HubCalculadorasConfig {
  pais: PaisGuiaPasoAPaso;
  path: string;
  titulo: string;
  meta: string;
  h1: string;
  intro: string;
  faqs: { q: string; a: string }[];
}

export default function HubCalculadoras({ config }: { config: HubCalculadorasConfig }) {
  const { pais, path, h1, intro, faqs } = config;
  const prefijo = pais === "cl" ? "" : `/${pais}`;
  const nombrePais = NOMBRE_PAIS[pais];
  const recursos = recursosCalculadorasHubPorPais(pais);
  const paisesDisponibles = paisesConHubCalculadoras();
  const cursoExcel = datosCursoParaGuia("excel", pais);

  const porArea = (["nomina", "impuestos", "indicadores"] as const)
    .map((area) => ({
      area,
      etiqueta: ETIQUETA_AREA_CALCULADORA[area],
      items: recursos.filter((r) => r.area === area),
    }))
    .filter((g) => g.items.length > 0);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: h1,
    description: config.meta,
    url: absoluteUrl(path),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: recursos.length,
      itemListElement: recursos.map((r: RecursoCatalogo, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: absoluteUrl(r.url),
        name: r.titulo,
        description: r.descripcionCorta,
      })),
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  const breadcrumbs =
    pais === "cl"
      ? [
          { name: "Inicio", path: "/" },
          { name: "Calculadoras", path },
        ]
      : [
          { name: "Inicio", path: prefijo },
          { name: "Calculadoras", path },
        ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(collectionJsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(breadcrumbs)) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd) }} />

      <div className="bg-canvas text-ink">
        <section className="border-b border-line">
          <div className="mx-auto max-w-[1400px] px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8">
            <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-faint">
              <Link href={prefijo || "/"} className="text-mute no-underline transition-colors hover:text-ink">
                Inicio
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-ink">Calculadoras</span>
            </nav>

            <div className="mt-8 max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                Calculadoras y plantillas Excel · {nombrePais}
              </p>
              <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
                {h1}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute sm:text-lg">
                {intro}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Selector de país">
                {paisesDisponibles.map((iso) => {
                  const hrefPais = iso === "cl" ? "/calculadoras" : `/${iso}/calculadoras`;
                  const activo = iso === pais;
                  return (
                    <Link
                      key={iso}
                      href={hrefPais}
                      aria-current={activo ? "page" : undefined}
                      className={
                        activo
                          ? "rounded-full border border-ink bg-ink px-3.5 py-1.5 text-xs font-semibold text-canvas no-underline"
                          : "rounded-full border border-line-strong bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink no-underline transition-colors hover:border-ink"
                      }
                    >
                      {NOMBRE_PAIS[iso]}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] space-y-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {porArea.map((grupo) => (
            <div key={grupo.area}>
              <h2 className="text-2xl font-bold tracking-tight text-ink">{grupo.etiqueta}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grupo.items.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-5 transition-colors hover:border-ink"
                  >
                    <div>
                      <span className="inline-flex items-center rounded-full border border-line bg-wash px-2.5 py-0.5 text-[11px] font-semibold text-mute">
                        {item.tipo === "calculadora" ? "Calculadora + plantilla Excel" : "Plantilla Excel"}
                      </span>
                      <h3 className="mt-3 text-lg font-bold leading-snug text-ink">{item.titulo}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-mute">{item.descripcionCorta}</p>
                    </div>
                    <div className="mt-5">
                      <Link
                        href={item.url}
                        className="inline-flex min-h-[40px] items-center text-sm font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                      >
                        {item.tipo === "calculadora"
                          ? `Calculadora de ${item.titulo.replace(/^Calculadora de\s+/i, "")}`
                          : "Ver guía y plantilla Excel"}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="border-t border-line bg-wash">
          <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                  Aprende {cursoExcel.nombre} en vivo
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Domina las fórmulas detrás de estas plantillas en nuestro curso en vivo
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
                  {cursoExcel.horas} horas en vivo por Zoom
                  {cursoExcel.textoCuotas ? ` · ${cursoExcel.textoCuotas}` : ""}. Revisa el programa completo, explora{" "}
                  <Link href="/plantillas" className="font-semibold text-ink underline underline-offset-4">
                    la biblioteca de plantillas
                  </Link>{" "}
                  o coordina tu clase gratis por WhatsApp.
                </p>
                <ClaseGratisFechaTexto
                  curso="excel"
                  nombreCurso={cursoExcel.nombre}
                  pais={pais}
                  className="mt-2 block text-xs font-semibold text-ink"
                />
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  href={`${prefijo}/cursos/excel`}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-ink bg-ink px-4 py-2.5 text-sm font-semibold text-canvas no-underline transition-opacity hover:opacity-90"
                >
                  Ver temario y precios
                </Link>
                <WhatsAppCta
                  page={path}
                  intent="curso"
                  course={cursoExcel.nombre}
                  courseSlug="excel"
                  country={pais}
                  ctaPosition="hub_calculadoras"
                  customText={
                    OFERTA_CLASE_GRATIS_WHATSAPP
                      ? `Hola, vengo de ${path} y quiero la clase gratis del curso de ${cursoExcel.nombre}`
                      : `Hola, vengo de ${path} y quiero información del curso de ${cursoExcel.nombre}`
                  }
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-line-strong bg-paper px-4 py-2.5 text-sm font-semibold text-ink no-underline transition-colors hover:border-ink"
                >
                  {OFERTA_CLASE_GRATIS_WHATSAPP ? "Pedir clase gratis" : "Consultar por WhatsApp"}
                </WhatsAppCta>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-canvas">
          <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Preguntas frecuentes</h2>
            <dl className="mt-6 grid gap-6 md:grid-cols-2">
              {faqs.map((f) => (
                <div key={f.q} className="rounded-2xl border border-line bg-paper p-5">
                  <dt className="text-base font-semibold text-ink">{f.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-mute">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </>
  );
}
