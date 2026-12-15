import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HubCalculadoras, { type HubCalculadorasConfig } from "@/components/calculadoras/HubCalculadoras";
import { paisesConHubCalculadoras } from "@/config/recursos";
import { localeOg } from "@/lib/paises/rutas";
import type { PaisGuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { absoluteUrl, pageOg } from "@/lib/seo";

export const revalidate = false;
export const dynamicParams = false;

type PaisHubRemoto = Exclude<PaisGuiaPasoAPaso, "cl">;

const CONFIGS: Partial<Record<PaisHubRemoto, HubCalculadorasConfig>> = {
  mx: {
    pais: "mx",
    path: "/mx/calculadoras",
    titulo: "Calculadoras laborales y fiscales de México con Excel",
    meta: "Calculadoras y plantillas Excel gratis de aguinaldo, finiquito, ISR, PTU, vacaciones y nómina para México con fuentes oficiales.",
    h1: "Calculadoras laborales y fiscales de México con Excel",
    intro:
      "Valores vigentes con fuentes oficiales de la LFT, SAT, INEGI e IMSS. Cada herramienta explica las fórmulas paso a paso e incluye su plantilla en Excel.",
    faqs: [
      {
        q: "¿Las calculadoras son oficiales?",
        a: "No sustituyen los cálculos del SAT ni la asesoría laboral o contable. Usan las tasas y reglas de la LFT, LISR e INEGI citadas en cada guía.",
      },
      {
        q: "¿Cada cuánto actualizan los valores?",
        a: "Actualizamos las constantes en cuanto se publican oficialmente la UMA del INEGI, la tabla de ISR en el DOF o el salario mínimo vigente.",
      },
      {
        q: "¿Puedo usar la plantilla para mi empresa?",
        a: "Sí. Todas las plantillas .xlsx pueden adaptarse a la nómina o cálculo interno de tu empresa y vienen sin macros.",
      },
    ],
  },
  co: {
    pais: "co",
    path: "/co/calculadoras",
    titulo: "Calculadoras laborales y de nómina de Colombia con Excel",
    meta: "Calculadoras y plantillas Excel gratis de nómina, prima, cesantías, intereses, liquidación de contrato y retención para Colombia con fuentes oficiales.",
    h1: "Calculadoras laborales y de nómina de Colombia con Excel",
    intro:
      "Valores vigentes con fuentes oficiales del Ministerio del Trabajo, DIAN y Código Sustantivo del Trabajo. Cada guía incluye fórmulas y plantilla en Excel.",
    faqs: [
      {
        q: "¿Las calculadoras son oficiales?",
        a: "Son estimaciones informativas basadas en el Código Sustantivo del Trabajo, la DIAN y los decretos vigentes citados en cada guía.",
      },
      {
        q: "¿Cada cuánto actualizan los valores?",
        a: "Actualizamos SMMLV, auxilio de transporte y UVT en cuanto se expiden los decretos y resoluciones oficiales correspondientes.",
      },
      {
        q: "¿Puedo usar la plantilla para mi empresa?",
        a: "Sí. Las plantillas de Excel están diseñadas para equipos contables y de talento humano sin macros.",
      },
    ],
  },
  pe: {
    pais: "pe",
    path: "/pe/calculadoras",
    titulo: "Calculadoras laborales y de renta de Perú con Excel",
    meta: "Calculadoras y plantillas Excel gratis de CTS, gratificación, vacaciones truncas, renta de quinta categoría y utilidades para Perú con fuentes oficiales.",
    h1: "Calculadoras laborales y de renta de Perú con Excel",
    intro:
      "Valores vigentes con fuentes oficiales del MTPE y SUNAT. Cada herramienta muestra el detalle legal paso a paso e incluye plantilla Excel descargable.",
    faqs: [
      {
        q: "¿Las calculadoras son oficiales?",
        a: "Son estimaciones basadas en la normativa del MTPE y SUNAT citada en cada página; no reemplazan asesoría legal o tributaria.",
      },
      {
        q: "¿Cada cuánto actualizan los valores?",
        a: "Actualizamos RMV y UIT apenas el Gobierno o el MEF publican el decreto supremo oficial vigente.",
      },
      {
        q: "¿Puedo usar la plantilla para mi empresa?",
        a: "Sí. Puedes usar y adaptar las plantillas .xlsx en tu área de planillas o contabilidad.",
      },
    ],
  },
};

export function generateStaticParams(): { pais: string }[] {
  return paisesConHubCalculadoras()
    .filter((p): p is PaisHubRemoto => p !== "cl" && CONFIGS[p] != null)
    .map((pais) => ({ pais }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pais: string }>;
}): Promise<Metadata> {
  const { pais } = await params;
  const config = CONFIGS[pais as PaisHubRemoto];
  if (!config || !paisesConHubCalculadoras().includes(pais as PaisGuiaPasoAPaso)) return {};
  const share = pageOg({
    title: config.titulo,
    description: config.meta,
    path: config.path,
    kicker: "Calculadoras · ProgramBI",
    tags: ["Calculadoras", "Excel"],
    alt: config.titulo,
  });

  return {
    title: { absolute: config.titulo },
    description: config.meta,
    alternates: { canonical: absoluteUrl(config.path) },
    openGraph: {
      title: config.titulo,
      description: config.meta,
      url: absoluteUrl(config.path),
      type: "website",
      siteName: "ProgramBI",
      locale: localeOg(pais),
      images: share.images,
    },
    twitter: share.twitter,
  };
}

export default async function CalculadorasPaisPage({
  params,
}: {
  params: Promise<{ pais: string }>;
}) {
  const { pais } = await params;
  const config = CONFIGS[pais as PaisHubRemoto];
  if (!config || !paisesConHubCalculadoras().includes(pais as PaisGuiaPasoAPaso)) {
    notFound();
  }
  return <HubCalculadoras config={config} />;
}
