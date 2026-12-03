import type { Metadata } from "next";
import { ORG_ID, SITE_URL } from "@/lib/seo";
import { hreflangDatosDe } from "@/lib/seo/datos-hreflang";
import {
  getMetaCarreras,
  TIPO_ETIQUETAS,
  tipoPrincipalDeCarrera,
  type CarreraRecord,
  type TipoIesKey,
} from "./carreras";
import { millonesCorto, pesos, porcentaje } from "./formato";
import {
  CARRERAS_SEO_MAPA,
  nombreCortoCarrera,
  tituloFichaCarreraConFormato,
} from "./carreras-seo-mapa";
import { filasPreset, PRESETS_MAP, type PresetSlug } from "./presets";

export interface MigajaDatos {
  label: string;
  path: string;
}

export const MIGAS_BASE: readonly MigajaDatos[] = [
  { label: "Inicio", path: "/" },
  { label: "Datos de Chile", path: "/datos" },
  { label: "Carreras", path: "/datos/carreras" },
];

/** Recorta un título a ≤ 60 caracteres sin dejar palabras cortadas ni signos colgantes. */
export function ajustarTitulo(base: string, conMarca = true, max = 60): string {
  const limpio = base.replace(/\s+/g, " ").trim();
  const sufijo = " | ProgramBI";
  if (conMarca && limpio.length + sufijo.length <= max) {
    return `${limpio}${sufijo}`;
  }
  if (limpio.length <= max) return limpio;
  let corte = limpio.slice(0, max).trim();
  const lastSpace = corte.lastIndexOf(" ");
  if (lastSpace >= Math.floor(max * 0.55)) corte = corte.slice(0, lastSpace);
  return corte.replace(/[\s:;,.\-–—|]+$/, "");
}

const SUFIJOS_DESCRIPCION = [
  " Compara sueldos al 4.º año, empleabilidad y aranceles vigentes.",
  " Compara sueldos oficiales, empleabilidad y aranceles.",
  " Compara sueldos, empleabilidad y aranceles.",
  " Revisa sueldos, empleabilidad y aranceles.",
  " Compara sueldos y empleabilidad oficial.",
  " Compara sueldos y empleabilidad.",
  " Revisa cifras oficiales SIES.",
  " Datos oficiales del SIES.",
] as const;

function limpiarCorteDescripcion(texto: string): string {
  let corte = texto.slice(0, 154).trim();
  const lastSpace = corte.lastIndexOf(" ");
  if (lastSpace > 110) corte = corte.slice(0, lastSpace);
  corte = corte.replace(/\s*\([^)]*$/, "").trim();
  const danglingRe =
    /\s+(?:al|de|del|en|el|la|los|las|un|una|y|o|e|u|con|por|para|sin|sobre|entre|según|sep|oct|nov|dic|año|años)$/i;
  while (danglingRe.test(corte)) {
    corte = corte.replace(danglingRe, "").trim();
  }
  return corte.replace(/[\s,;:.\-–—(]+$/, "") + ".";
}

/** Garantiza description <= 155 caracteres (ideal 140-155) sin cortar palabras ni frases. */
export function ajustarDescripcion(candidatos: string[], fallbackBase: string): string {
  const limpios = candidatos.map((c) => c.replace(/\s+/g, " ").trim()).filter(Boolean);
  for (const t of limpios) {
    if (t.length >= 140 && t.length <= 155) return t;
  }
  for (const base of limpios) {
    if (base.length <= 155) {
      const baseConPunto = /[.!?]$/.test(base) ? base : `${base}.`;
      for (const sufijo of SUFIJOS_DESCRIPCION) {
        const unido = `${baseConPunto}${sufijo}`;
        if (unido.length >= 140 && unido.length <= 155) return unido;
      }
      for (const sufijo of SUFIJOS_DESCRIPCION) {
        const unido = `${baseConPunto}${sufijo}`;
        if (unido.length <= 155) return unido;
      }
      return baseConPunto;
    }
  }
  const base = limpios[0] ?? fallbackBase.replace(/\s+/g, " ").trim();
  if (base.length <= 155) return base;
  return limpiarCorteDescripcion(base);
}

export function ogUrlDe(path: string, version: string): string {
  const clean = path === "/" ? "" : path;
  return `${SITE_URL}${clean}/opengraph-image?v=${encodeURIComponent(version)}`;
}

export function metadataHubCarreras(): Metadata {
  const meta = getMetaCarreras();
  const path = "/datos/carreras";
  const title = "Ranking de carreras en Chile 2026: sueldos y empleo";
  const description = ajustarDescripcion(
    [
      `Ranking oficial 2026-2027 de ${meta.conteos.genericas_unicas} carreras en Chile (mifuturo.cl): sueldo bruto al 4.º año en pesos de septiembre 2026, empleabilidad y aranceles.`,
      `Ranking oficial 2026-2027 de ${meta.conteos.genericas_unicas} carreras en Chile: sueldo bruto al 4.º año, empleabilidad y aranceles (mifuturo.cl).`,
    ],
    `Ranking oficial de carreras en Chile (${meta.edicion}): sueldos y empleabilidad.`
  );
  const url = `${SITE_URL}${path}`;
  const ogImg = ogUrlDe(path, meta.edicion);
  const finalTitle = ajustarTitulo(title, false);
  const languages = hreflangDatosDe(path);
  return {
    title: { absolute: finalTitle },
    description,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "ProgramBI",
      locale: "es_CL",
      url,
      title: finalTitle,
      description,
      images: [{ url: ogImg, width: 1200, height: 630, alt: finalTitle }],
    },
    twitter: { card: "summary_large_image", title: finalTitle, description, images: [ogImg] },
  };
}

function construirDescripcionFicha(carrera: CarreraRecord): string {
  const principal = tipoPrincipalDeCarrera(carrera);
  const ing1 = principal?.data.ing[0] ?? null;
  const ing4 = principal?.data.ing[3] ?? null;
  const emp1 = principal?.data.emp1 ?? null;

  const cfg = CARRERAS_SEO_MAPA[carrera.slug] ?? {};
  const art = cfg.articulo ?? "un";
  const personaMeta = cfg.personaMeta ?? cfg.persona;
  const nombreCorto = nombreCortoCarrera(carrera);
  const sujeto = personaMeta
    ? `${art === "una" ? "Una" : "Un"} ${personaMeta}`
    : `Un titulado de ${nombreCorto}`;

  const esTecnica =
    !principal ||
    principal.key !== "u" ||
    /^t[eé]cnico\b/i.test(carrera.nombre) ||
    carrera.slug.startsWith("tecnico-");
  const inst = esTecnica ? "institutos" : "universidades";

  const empStr = emp1 !== null ? porcentaje(emp1).replace("\u00a0", " ") : null;
  const ing1Str = ing1 !== null ? pesos(ing1) : null;
  const ing4Str = ing4 !== null ? pesos(ing4) : null;

  const bases: string[] = [];
  if (ing1Str && ing4Str && empStr) {
    bases.push(
      `${sujeto} gana ${ing1Str} brutos al 1.er año y ${ing4Str} al 4.º año, con ${empStr} de empleabilidad.`,
      `${sujeto}: ${ing1Str} brutos al 1.er año y ${ing4Str} al 4.º, ${empStr} de empleabilidad.`
    );
  } else if (ing4Str && empStr) {
    bases.push(
      `${sujeto} gana ${ing4Str} brutos al 4.º año, con ${empStr} de empleabilidad oficial.`,
      `${sujeto}: ${ing4Str} brutos al 4.º año y ${empStr} de empleabilidad oficial.`
    );
  } else if (ing1Str && empStr) {
    bases.push(
      `${sujeto} gana ${ing1Str} brutos al 1.er año, con ${empStr} de empleabilidad oficial.`
    );
  } else if (empStr) {
    bases.push(
      `${sujeto} registra ${empStr} de empleabilidad al 1.er año en Chile según el SIES.`
    );
  } else {
    bases.push(
      `Revisa cifras oficiales de ${nombreCorto} en Chile según el SIES (Mineduc).`
    );
  }

  const colasBase = [
    ` Compara ${inst}, aranceles y ranking oficial.`,
    ` Compara ${inst}, aranceles y ranking.`,
    ` Compara ${inst} y aranceles.`,
    ` Compara aranceles y ranking.`,
    ` Compara aranceles.`,
    ` Compara ${inst}, aranceles, duración y ranking oficial.`,
    ` Revisa el detalle completo por institución y arancel.`,
    "",
  ];
  const colas = cfg.colaMetaOverride ? [cfg.colaMetaOverride, ...colasBase] : colasBase;

  for (const base of bases) {
    for (const cola of colas) {
      const candidato = `${base}${cola}`;
      if (candidato.length >= 140 && candidato.length <= 155) {
        return candidato;
      }
    }
  }

  // Fallback limpio sin cortar a mitad de palabra ni frase
  const candidatos = bases.flatMap((base) => colas.map((cola) => `${base}${cola}`));
  const mejor =
    candidatos.find((c) => c.length <= 155 && c.length >= 120) ??
    candidatos.find((c) => c.length <= 155) ??
    bases[bases.length - 1];
  return mejor;
}

export function metadataFichaCarrera(carrera: CarreraRecord, indexable: boolean): Metadata {
  const meta = getMetaCarreras();
  const path = `/datos/carreras/${carrera.slug}`;
  const url = `${SITE_URL}${path}`;

  const { title } = tituloFichaCarreraConFormato(carrera);
  const description = construirDescripcionFicha(carrera);

  const ogImg = ogUrlDe(path, meta.edicion);
  const languages = indexable ? hreflangDatosDe(path) : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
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

export function metadataPreset(preset: PresetSlug): Metadata {
  const meta = getMetaCarreras();
  const def = PRESETS_MAP[preset];
  const path = `/datos/carreras/${preset}`;
  const url = `${SITE_URL}${path}`;
  let rawTitle = def.titleSeo;
  if (preset === "mejor-pagadas") {
    const top = filasPreset("mejor-pagadas")[0];
    if (top?.ing4) {
      const candidato = `Carreras mejor pagadas Chile 2026: ${top.nombre} ${pesos(top.ing4)}`;
      if (candidato.length <= 60) {
        rawTitle = candidato;
      }
    }
  }
  const title = ajustarTitulo(rawTitle, false);
  const description = ajustarDescripcion([def.descriptionSeo], def.descriptionSeo);
  const ogImg = ogUrlDe(path, meta.edicion);
  const languages = hreflangDatosDe(path);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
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

export function metadataSimpleDatos({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  const meta = getMetaCarreras();
  const url = `${SITE_URL}${path}`;
  const finalTitle = ajustarTitulo(title, false);
  const finalDesc = ajustarDescripcion([description], description);
  const ogImg = ogUrlDe(path, meta.edicion);
  const languages = hreflangDatosDe(path);
  return {
    title: { absolute: finalTitle },
    description: finalDesc,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "ProgramBI",
      locale: "es_CL",
      url,
      title: finalTitle,
      description: finalDesc,
      images: [{ url: ogImg, width: 1200, height: 630, alt: finalTitle }],
    },
    twitter: { card: "summary_large_image", title: finalTitle, description: finalDesc, images: [ogImg] },
  };
}

export function breadcrumbsSchema(migas: readonly MigajaDatos[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: migas.map((m, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: m.label,
      item: `${SITE_URL}${m.path === "/" ? "" : m.path}`,
    })),
  };
}

export function faqPageSchema(faqs: readonly { pregunta: string; respuesta: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.pregunta,
      acceptedAnswer: { "@type": "Answer", text: f.respuesta },
    })),
  };
}

export function itemListSchema(
  name: string,
  items: readonly { nombre: string; slug: string; tipo?: TipoIesKey }[]
) {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.tipo ? `${item.nombre} (${TIPO_ETIQUETAS[item.tipo].corto})` : item.nombre,
      url: `${SITE_URL}/datos/carreras/${item.slug}`,
    })),
  };
}

export function datasetCarrerasSchema(opts: {
  path: string;
  name: string;
  description: string;
  csvPath?: string;
  csvName?: string;
}) {
  const meta = getMetaCarreras();
  const url = `${SITE_URL}${opts.path}`;
  const distribution = [
    ...(opts.csvPath
      ? [
          {
            "@type": "DataDownload",
            name: opts.csvName ?? `${opts.name} (CSV)`,
            encodingFormat: "text/csv",
            contentUrl: `${SITE_URL}${opts.csvPath}`,
          },
        ]
      : []),
    {
      "@type": "DataDownload",
      name: "Ranking de carreras en Chile (CSV)",
      encodingFormat: "text/csv",
      contentUrl: `${SITE_URL}/datos/carreras/csv/ranking-carreras.csv`,
    },
    {
      "@type": "DataDownload",
      name: "Carreras por institución en Chile (CSV)",
      encodingFormat: "text/csv",
      contentUrl: `${SITE_URL}/datos/carreras/csv/carreras-instituciones.csv`,
    },
  ];
  return {
    "@type": "Dataset",
    "@id": `${url}#dataset`,
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: "es-CL",
    creator: { "@type": "Organization", "@id": ORG_ID, name: "ProgramBI" },
    isBasedOn: meta.fuentes.slice(0, 4).map((f) => f.url),
    usageInfo: meta.metodologia_pdf_url,
    creditText: `Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc), edición ${meta.edicion}.`,
    temporalCoverage: "2021/2025",
    spatialCoverage: { "@type": "Place", name: "Chile" },
    dateModified: meta.fetched_at.slice(0, 10),
    variableMeasured: [
      "Ingreso promedio bruto mensual 1.º al 5.º año (CLP de septiembre de 2026)",
      "Empleabilidad 1.er y 2.º año (%)",
      "Duración formal y real (semestres)",
      "Arancel anual vigente (CLP)",
    ],
    distribution,
  };
}

export function webAppSchema(opts: { path: string; name: string; description: string }) {
  return {
    "@type": "WebApplication",
    name: opts.name,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "All",
    isAccessibleForFree: true,
    inLanguage: "es-CL",
  };
}
