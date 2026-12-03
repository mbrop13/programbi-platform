import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import regionesCatalogo from "./regiones-catalogo.json";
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

export interface RegionCarreraPagina {
  slug: string;
  nombre: string;
  nombreOficial: string;
  carrerasUnicas: number;
  programasRegionales: number;
  filas: RankingItem[];
  medianaIng4: number | null;
  medianaArancel: number | null;
  topCarrera: RankingItem | null;
}

function normRegion(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchCatalogoRegion(nombreEnDatos: string) {
  const n = normRegion(nombreEnDatos);
  if (n.includes("ohiggins") || n.includes("bernardo")) {
    return regionesCatalogo.find((r) => r.slug === "ohiggins") ?? null;
  }
  if (n.includes("metropolitana")) {
    return regionesCatalogo.find((r) => r.slug === "metropolitana") ?? null;
  }
  if (n.includes("araucania")) {
    return regionesCatalogo.find((r) => r.slug === "araucania") ?? null;
  }
  if (n.includes("magallanes")) {
    return regionesCatalogo.find((r) => r.slug === "magallanes") ?? null;
  }
  if (n.includes("aysen")) {
    return regionesCatalogo.find((r) => r.slug === "aysen") ?? null;
  }
  return (
    regionesCatalogo.find((r) => normRegion(r.nombre) === n || normRegion(r.nombreOficial) === n) ??
    null
  );
}

let cacheRegiones: RegionCarreraPagina[] | null = null;

export function getRegionesCarreras(): RegionCarreraPagina[] {
  if (cacheRegiones) return cacheRegiones;
  const indexables = new Set(getCarreras().filter(esFichaIndexable).map((c) => c.slug));
  const ranking = getRankingCarreras().filter((r) => indexables.has(r.slug));

  const grupos = new Map<
    string,
    {
      nombre: string;
      nombreOficial: string;
      slugs: Set<string>;
      filas: RankingItem[];
    }
  >();

  for (const r of ranking) {
    for (const regRaw of r.regiones) {
      const cat = matchCatalogoRegion(regRaw);
      if (!cat) continue;
      const entry = grupos.get(cat.slug) ?? {
        nombre: cat.nombre,
        nombreOficial: cat.nombreOficial,
        slugs: new Set(),
        filas: [],
      };
      entry.slugs.add(r.slug);
      entry.filas.push(r);
      grupos.set(cat.slug, entry);
    }
  }

  const resultado: RegionCarreraPagina[] = [];
  for (const [slug, entry] of grupos.entries()) {
    if (entry.slugs.size < 10) continue;
    const filas = [...entry.filas].sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0));
    const ing4Vals = filas.map((f) => f.ing4).filter((x): x is number => x !== null);
    const aranceles = filas.map((f) => f.arancel_med).filter((x): x is number => x !== null);
    resultado.push({
      slug,
      nombre: entry.nombre,
      nombreOficial: entry.nombreOficial,
      carrerasUnicas: entry.slugs.size,
      programasRegionales: filas.reduce((acc, f) => acc + f.programas, 0),
      filas,
      medianaIng4: mediana(ing4Vals),
      medianaArancel: mediana(aranceles),
      topCarrera: filas.find((f) => f.ing4 !== null) ?? filas[0] ?? null,
    });
  }

  cacheRegiones = resultado.sort((a, b) => b.carrerasUnicas - a.carrerasUnicas);
  return cacheRegiones;
}

export function getRegionCarreraPorSlug(slug: string): RegionCarreraPagina | null {
  return getRegionesCarreras().find((r) => r.slug === slug) ?? null;
}

export function metadataRegionCarrera(region: RegionCarreraPagina): Metadata {
  const meta = getMetaCarreras();
  const path = `/datos/carreras/regiones/${region.slug}`;
  const url = `${SITE_URL}${path}`;
  const rawTitle = `Carreras en ${region.nombre} 2026: oferta y sueldos`;
  const altTitle = `Carreras ${region.nombre} 2026: oferta y sueldos SIES`;
  const title =
    rawTitle.length <= 60
      ? rawTitle
      : altTitle.length <= 60
        ? altTitle
        : ajustarTitulo(altTitle, false);
  const conOficial = `${entero(region.carrerasUnicas)} carreras con oferta vigente en ${region.nombreOficial}: aranceles regionales y sueldos SIES 2026-2027 (pesos sep 2026).`;
  const conCorto = `${entero(region.carrerasUnicas)} carreras con oferta en ${region.nombre}: aranceles regionales, sueldos al 4.º año y empleabilidad SIES 2026-2027.`;
  const conCortoBreve = `${entero(region.carrerasUnicas)} carreras en ${region.nombre}: aranceles regionales y sueldos nacionales SIES 2026-2027.`;
  const description = ajustarDescripcion(
    [conOficial, conCorto, conCortoBreve],
    `Carreras en ${region.nombre} (${meta.edicion}): oferta y sueldos.`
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

export function faqsRegionCarrera(region: RegionCarreraPagina): { pregunta: string; respuesta: string }[] {
  const top = region.topCarrera;
  return [
    {
      pregunta: `¿Los sueldos mostrados corresponden solo a titulados que trabajan en ${region.nombre}?`,
      respuesta:
        "No. Según la metodología del Mineduc, el SII no autoriza desagregar los ingresos de titulados por región por secreto tributario. La oferta de carreras corresponde a la región, pero los sueldos y empleabilidad son promedios nacionales SIES 2026-2027.",
    },
    {
      pregunta: `¿Cuántas carreras se dictan en ${region.nombreOficial}?`,
      respuesta: `En la base vigente se registran ${entero(region.carrerasUnicas)} carreras genéricas con oferta presencial o semipresencial en ${region.nombreOficial} (${region.filas.length} segmentos U/IP/CFT).`,
    },
    {
      pregunta: `¿Cuál es la carrera con mayor sueldo nacional disponible en ${region.nombre}?`,
      respuesta: top?.ing4
        ? `Entre las carreras dictadas en ${region.nombre}, lidera a nivel nacional ${top.nombre} (${TIPO_ETIQUETAS[top.tipo].plural}) con ${pesos(top.ing4)} brutos mensuales al 4.º año (pesos de septiembre de 2026).`
        : `Revisa la tabla superior ordenada por ingreso bruto nacional al 4.º año.`,
    },
    {
      pregunta: "¿Cuál es la mediana de arancel y sueldo de las carreras en la región?",
      respuesta: `Las carreras con oferta en ${region.nombre} registran una mediana nacional de ${pesos(region.medianaIng4)} brutos al 4.º año y una mediana de arancel referencial de ${pesos(region.medianaArancel)} anuales.`,
    },
    {
      pregunta: "¿Por qué la oferta regional y los aranceles pueden diferir entre sedes?",
      respuesta:
        "Cada institución fija aranceles, jornadas y vacantes por sede. Puedes revisar el detalle exacto de sedes y aranceles dentro de la ficha de cada carrera.",
    },
    {
      pregunta: "¿Qué significa la empleabilidad al primer año en esta tabla?",
      respuesta:
        "Mide el porcentaje nacional de titulados que percibió ingresos iguales o superiores al sueldo mínimo durante su primer año posterior a titularse (base SIES 2026-2027).",
    },
  ];
}
