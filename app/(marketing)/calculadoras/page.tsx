import type { Metadata } from "next";
import HubCalculadoras, { type HubCalculadorasConfig } from "@/components/calculadoras/HubCalculadoras";
import { hreflangCalculadoras } from "@/lib/paises/rutas";
import { absoluteUrl, pageOg } from "@/lib/seo";

export const revalidate = false;

const PATH = "/calculadoras";
const TITULO = "Calculadoras laborales y de impuestos: Chile y LatAm";
const META =
  "Calculadoras y plantillas Excel gratis de boletas de honorarios, liquidación de sueldo, finiquito, vacaciones y arriendo por IPC en Chile y LatAm.";

const CONFIG: HubCalculadorasConfig = {
  pais: "cl",
  path: PATH,
  titulo: TITULO,
  meta: META,
  h1: TITULO,
  intro:
    "Valores vigentes 2026–2027 con fuentes oficiales del SII, Dirección del Trabajo e INE. Cada cálculo incluye su fórmula explicada y plantilla descargable en Excel.",
  faqs: [
    {
      q: "¿Las calculadoras son oficiales?",
      a: "No reemplazan los portales del SII, Dirección del Trabajo ni asesoría contable. Usan las tasas y fórmulas oficiales citadas en cada página como estimación práctica.",
    },
    {
      q: "¿Cada cuánto actualizan los valores?",
      a: "Actualizamos los parámetros en un módulo único apenas se publican las cifras oficiales en el SII, la Dirección del Trabajo, el INE o el Ministerio respectivo.",
    },
    {
      q: "¿Puedo usar la plantilla para mi empresa?",
      a: "Sí. Las plantillas .xlsx están listas para usar y adaptar en tu equipo, sin macros y con la hoja Parametros separada.",
    },
    {
      q: "¿Necesito registrarme para usar la calculadora?",
      a: "No. Las calculadoras web funcionan sin formulario en tu navegador; el correo solo se solicita si quieres descargar la plantilla completa en Excel.",
    },
  ],
};

const share = pageOg({
  title: TITULO,
  description: META,
  path: PATH,
  kicker: "Calculadoras · Chile y LatAm",
  tags: ["Calculadoras", "Excel", "Chile"],
  alt: TITULO,
});

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: META,
  alternates: {
    canonical: absoluteUrl(PATH),
    languages: hreflangCalculadoras(),
  },
  openGraph: {
    title: TITULO,
    description: META,
    url: absoluteUrl(PATH),
    type: "website",
    siteName: "ProgramBI",
    locale: "es_CL",
    images: share.images,
  },
  twitter: share.twitter,
};

export default function CalculadorasChilePage() {
  return <HubCalculadoras config={CONFIG} />;
}
