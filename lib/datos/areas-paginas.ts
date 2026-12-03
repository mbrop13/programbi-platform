import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import {
  esFichaIndexable,
  getCarreras,
  getMetaCarreras,
  getRankingCarreras,
  mediana,
  TIPO_ETIQUETAS,
  type RankingItem,
} from "./carreras";
import { entero, pesos, porcentaje } from "./formato";
import { ajustarDescripcion, ajustarTitulo, ogUrlDe } from "./seo-carreras";
import type { PresetAreaContexto } from "./presets";

export interface AreaCarreraPagina {
  slug: string;
  nombre: string;
  carrerasUnicas: number;
  filas: RankingItem[];
  medianaIng4: number | null;
  medianaEmp1: number | null;
  topCarrera: RankingItem | null;
  areaContexto: PresetAreaContexto;
}

export function areaSlugDeNombre(nombre: string): string {
  return nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function mapAreaContexto(slug: string): PresetAreaContexto {
  if (slug.includes("tecnologia") || slug.includes("ciencias-basicas")) return "datos";
  if (slug.includes("administracion")) return "finanzas";
  if (slug.includes("salud")) return "salud";
  if (slug.includes("educacion")) return "educacion";
  return "general";
}

let cacheAreas: AreaCarreraPagina[] | null = null;

export function getAreasCarreras(): AreaCarreraPagina[] {
  if (cacheAreas) return cacheAreas;
  const indexables = new Set(getCarreras().filter(esFichaIndexable).map((c) => c.slug));
  const ranking = getRankingCarreras().filter((r) => indexables.has(r.slug));

  const grupos = new Map<string, { nombre: string; slugs: Set<string>; filas: RankingItem[] }>();
  for (const r of ranking) {
    const slug = areaSlugDeNombre(r.area);
    const entry = grupos.get(slug) ?? { nombre: r.area, slugs: new Set(), filas: [] };
    entry.slugs.add(r.slug);
    entry.filas.push(r);
    grupos.set(slug, entry);
  }

  const resultado: AreaCarreraPagina[] = [];
  for (const [slug, entry] of grupos.entries()) {
    if (entry.slugs.size < 5) continue;
    const filas = [...entry.filas].sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0));
    const ing4Vals = filas.map((f) => f.ing4).filter((x): x is number => x !== null);
    const empVals = filas.map((f) => f.emp1).filter((x): x is number => x !== null);
    resultado.push({
      slug,
      nombre: entry.nombre,
      carrerasUnicas: entry.slugs.size,
      filas,
      medianaIng4: mediana(ing4Vals),
      medianaEmp1: mediana(empVals),
      topCarrera: filas.find((f) => f.ing4 !== null) ?? filas[0] ?? null,
      areaContexto: mapAreaContexto(slug),
    });
  }

  cacheAreas = resultado.sort((a, b) => b.carrerasUnicas - a.carrerasUnicas);
  return cacheAreas;
}

export function getAreaCarreraPorSlug(slug: string): AreaCarreraPagina | null {
  return getAreasCarreras().find((a) => a.slug === slug) ?? null;
}

export function metadataAreaCarrera(area: AreaCarreraPagina): Metadata {
  const meta = getMetaCarreras();
  const path = `/datos/carreras/areas/${area.slug}`;
  const url = `${SITE_URL}${path}`;
  const rawTitle = `Carreras de ${area.nombre} en Chile 2026: sueldos y empleo`;
  const altTitle = `${area.nombre} en Chile 2026: sueldos y empleabilidad`;
  const altTitleCorto = `${area.nombre} en Chile 2026: sueldos y empleo`;
  const title =
    rawTitle.length <= 60
      ? rawTitle
      : altTitle.length <= 60
        ? altTitle
        : altTitleCorto.length <= 60
          ? altTitleCorto
          : ajustarTitulo(altTitleCorto, false);
  const conTop = area.topCarrera?.ing4
    ? `Ranking 2026-2027 de ${area.carrerasUnicas} carreras de ${area.nombre} en Chile: lidera ${area.topCarrera.nombre} (${pesos(area.topCarrera.ing4)} al 4.º año).`
    : `Ranking 2026-2027 de ${area.carrerasUnicas} carreras de ${area.nombre} en Chile según mifuturo.cl.`;
  const conTopCorto = area.topCarrera?.ing4
    ? `Carreras de ${area.nombre} en Chile 2026: lidera ${area.topCarrera.nombre} (${pesos(area.topCarrera.ing4)}).`
    : `Carreras de ${area.nombre} en Chile (SIES 2026-2027): sueldos y empleabilidad.`;
  const sinTop = `Ranking SIES 2026-2027 de ${area.carrerasUnicas} carreras de ${area.nombre} en Chile: sueldos al 4.º año, empleabilidad y aranceles.`;
  const description = ajustarDescripcion(
    [conTop, conTopCorto, sinTop],
    `Ranking de carreras de ${area.nombre} en Chile (${meta.edicion}).`
  );
  const ogImg = ogUrlDe("/datos/carreras", meta.edicion);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "ProgramBI",
      locale: "es_CL",
      url,
      title,
      description,
      images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImg] },
  };
}

export function faqsAreaCarrera(area: AreaCarreraPagina): { pregunta: string; respuesta: string }[] {
  const top = area.topCarrera;
  return [
    {
      pregunta: `¿Cuál es la carrera mejor pagada de ${area.nombre} en Chile?`,
      respuesta: top?.ing4
        ? `Según mifuturo.cl 2026-2027, lidera ${top.nombre} (${TIPO_ETIQUETAS[top.tipo].plural}) con ${pesos(top.ing4)} brutos mensuales promedio al 4.º año en pesos de septiembre de 2026.`
        : `Revisa la tabla superior ordenada por ingreso bruto promedio al 4.º año según el SIES 2026-2027.`,
    },
    {
      pregunta: `¿Cuánto gana en promedio una carrera de ${area.nombre}?`,
      respuesta: `Entre las ${entero(area.carrerasUnicas)} carreras genéricas del área (${area.filas.length} segmentos U/IP/CFT), la mediana salarial al 4.º año alcanza ${pesos(area.medianaIng4)} brutos mensuales y la mediana de empleabilidad al 1.er año es de ${porcentaje(area.medianaEmp1)}.`,
    },
    {
      pregunta: "¿Los sueldos de esta área están expresados en pesos líquidos o brutos?",
      respuesta:
        "Todos los montos corresponden a ingresos brutos mensualizados antes de descuentos legales e impuestos, reajustados por IPC a pesos de septiembre de 2026.",
    },
    {
      pregunta: "¿El promedio salarial incluye a personas sin empleo?",
      respuesta:
        "No. Según la metodología oficial del SIES, solo se promedian titulados con declaraciones ante el SII iguales o superiores al sueldo mínimo mensual.",
    },
    {
      pregunta: "¿Qué mide la empleabilidad publicada en cada carrera?",
      respuesta:
        "Indica el porcentaje de titulados que percibió ingresos iguales o superiores al ingreso mínimo durante el primer año posterior a su titulación; no verifica si trabajan en su disciplina.",
    },
    {
      pregunta: "¿Por qué se separan Universidades, IP y CFT dentro del área?",
      respuesta:
        "Porque la duración formal, el nivel del título y las cohortes varían entre tipos de institución. Cada segmento refleja su propia base estadística en mifuturo.cl.",
    },
  ];
}
