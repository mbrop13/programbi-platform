import type { Metadata } from "next";
import { ORG_ID, SITE_URL } from "@/lib/seo";
import { datosTerritorio, FECHA_EDICION, FUENTE_ENE, LICENCIA, PERIODO_ACTUAL, REVISION_DESEMPLEO, type Observacion } from "./desempleo";
import { periodo, personas, tasa } from "./desempleo-formato";
import { NACIONAL, rutaTerritorio } from "./regiones";

export type Migaja = { label: string; path: string };
export type Pregunta = { pregunta: string; respuesta: string };
export const MIGAS_DATOS = [
  { label: "Inicio", path: "/" },
  { label: "Datos de Chile", path: "/datos" },
];

const SUFIJOS = [
  "Explora la serie histórica desde 2010, compara con Chile y descarga los datos oficiales en CSV o Excel.",
  "Revisa el histórico desde 2010, compáralo con Chile y descarga el CSV o Excel con datos oficiales.",
  "Compara con Chile, revisa la serie desde 2010 y descarga los datos oficiales en Excel o CSV.",
  "Revisa la serie desde 2010, compara con Chile y descarga los datos oficiales en CSV o Excel.",
  "Compara con Chile y explora la serie desde 2010 con descargas oficiales en CSV o Excel.",
  "Mira la serie desde 2010 y descarga datos oficiales en CSV o Excel para comparar con Chile.",
  "Compara con Chile y descarga la serie oficial desde 2010 en CSV o Excel.",
  "Consulta el histórico y descarga los datos oficiales en CSV o Excel.",
  "Compara con Chile y descarga el histórico en CSV o Excel.",
];

export function metaObservatorio(slug: string, nombre: string, esHub = false): Metadata {
  const esChile = slug === NACIONAL;
  const path = esHub ? "/datos" : rutaTerritorio(slug);
  const fecha = periodo(PERIODO_ACTUAL);
  const principal = esHub || esChile ? "Chile" : nombre;
  const datos = datosTerritorio(slug);
  const fallbackTitle = esHub
    ? "Datos de Chile: observatorio de desempleo del INE"
    : esChile
      ? "Desempleo en Chile: tasa actual y por región (INE)"
      : `Desempleo en ${nombre}: tasa e histórico`;
  if (!datos) return { title: { absolute: fallbackTitle }, robots: { index: false, follow: true } };

  const valor = tasa(datos.actual.tasa).replace("\u00a0", " ");
  let finalTitle = fallbackTitle;
  if (!esHub) {
    if (esChile) {
      const t1 = `Tasa de desempleo en Chile: ${valor} (${fecha})`;
      const t2 = `Tasa de desempleo en Chile: ${valor} (INE)`;
      finalTitle = t1.length <= 60 ? t1 : t2;
    } else {
      const t1 = `Desempleo en ${nombre}: ${valor} en ${fecha} (INE)`;
      const t2 = `Desempleo en ${nombre}: ${valor} (${fecha})`;
      finalTitle = t1.length <= 60 ? t1 : t2;
    }
  }

  let description: string;
  if (esChile && !esHub) {
    const metaChile = `Tasa de desempleo en Chile: ${valor} en ${fecha}, según el INE (${personas(datos.actual.des)} personas desocupadas). Compara las 16 regiones y descarga la serie oficial.`;
    const metaChileMedia = `Tasa de desempleo en Chile: ${valor} en ${fecha}, según el INE (${personas(datos.actual.des)} personas desocupadas). Compara las 16 regiones y descarga la serie.`;
    const metaChileCorta = `Tasa de desempleo en Chile: ${valor} en ${fecha}, según el INE (${personas(datos.actual.des)} personas desocupadas). Compara las 16 regiones.`;
    description =
      metaChile.length <= 155
        ? metaChile
        : metaChileMedia.length <= 155
          ? metaChileMedia
          : metaChileCorta;
  } else {
    const inicio = `Tasa de desempleo en ${principal}: ${valor} en ${fecha}, según el INE. `;
    description =
      SUFIJOS.map((opcion) => inicio + opcion).find((texto) => texto.length >= 140 && texto.length <= 155) ??
      inicio + "Explora el histórico y descarga los datos oficiales.";
  }

  const url = `${SITE_URL}${path}`;
  const imagen = `${SITE_URL}/datos/desempleo/og/${esHub ? "hub" : slug}?v=${REVISION_DESEMPLEO}`;
  return {
    title: { absolute: finalTitle },
    description,
    keywords: ["desempleo", `tasa de desocupación ${principal}`, "Encuesta Nacional de Empleo", "INE Chile"],
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "ProgramBI",
      locale: "es_CL",
      url,
      title: finalTitle,
      description,
      images: [{ url: imagen, width: 1200, height: 630, alt: `Desempleo en ${principal}, ${valor}` }],
    },
    twitter: { card: "summary_large_image", title: finalTitle, description, images: [imagen] },
  };
}

export function breadcrumbs(migas: readonly Migaja[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: migas.map(({ label, path }, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: `${SITE_URL}${path === "/" ? "" : path}`,
    })),
  };
}

export function dataset(slug: string, nombre: string, descripcion: string, serie: readonly Observacion[]) {
  const url = `${SITE_URL}${rutaTerritorio(slug)}`;
  return {
    "@type": "Dataset",
    "@id": `${url}#serie-ene`,
    name: `Serie trimestral de desocupación de ${nombre} (INE, ENE)`,
    description: descripcion,
    url,
    inLanguage: "es-CL",
    creator: { "@type": "Organization", "@id": ORG_ID, name: "ProgramBI" },
    isBasedOn: FUENTE_ENE,
    license: LICENCIA,
    temporalCoverage: `${serie[0].p}/${PERIODO_ACTUAL}`,
    spatialCoverage: { "@type": "Place", name: nombre, containedInPlace: slug === NACIONAL ? undefined : { "@type": "Country", name: "Chile" } },
    variableMeasured: [
      "Tasa de desocupación (%)", "Tasa de ocupación (%)", "Tasa de participación (%)",
      "Fuerza de trabajo (miles de personas)", "Ocupados (miles de personas)", "Desocupados (miles de personas)",
    ],
    dateModified: FECHA_EDICION,
    distribution: [
      { "@type": "DataDownload", name: `Serie de ${nombre} en CSV`, encodingFormat: "text/csv", contentUrl: `${SITE_URL}/datos/desempleo/csv/${slug}.csv` },
      { "@type": "DataDownload", name: "Chile y regiones en Excel", encodingFormat: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", contentUrl: `${SITE_URL}/datos/desempleo/desempleo-chile.xlsx` },
    ],
  };
}

export function faqSchema(preguntas: readonly Pregunta[]) {
  return {
    "@type": "FAQPage",
    mainEntity: preguntas.map(({ pregunta, respuesta }) => ({
      "@type": "Question", name: pregunta, acceptedAnswer: { "@type": "Answer", text: respuesta },
    })),
  };
}
