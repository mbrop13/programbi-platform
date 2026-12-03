import { readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  CarreraCo,
  CarreraIesItemCo,
  CarrerasDatasetCo,
  CarrerasIesDatasetCo,
  MetaCarrerasCo,
  NivelFormacionCo,
} from "./types";

interface CarrerasCacheCo {
  data: CarrerasDatasetCo;
  fichas: CarreraCo[];
  rankings: CarreraCo[];
  rankingsPorNivel: Map<NivelFormacionCo, CarreraCo[]>;
  bySlug: Map<string, CarreraCo>;
  fichaBySlug: Map<string, CarreraCo>;
  medianaPorNivel: Map<NivelFormacionCo, { mediana_smmlv: number; mediana_cop_2026: number }>;
  posicionPorSlug: Map<string, { posicion: number; total: number }>;
}

let carrerasCache: CarrerasCacheCo | null = null;
let carrerasIesCache: CarrerasIesDatasetCo | null = null;

function getCarrerasCache(): CarrerasCacheCo {
  if (carrerasCache) return carrerasCache;

  const raw = readFileSync(join(process.cwd(), "data", "co", "carreras.json"), "utf8");
  const data = JSON.parse(raw) as CarrerasDatasetCo;

  const bySlug = new Map<string, CarreraCo>();
  const fichaBySlug = new Map<string, CarreraCo>();
  const fichas: CarreraCo[] = [];
  const rankings: CarreraCo[] = [];
  const rankingsPorNivel = new Map<NivelFormacionCo, CarreraCo[]>();
  const fichasPorNivel = new Map<NivelFormacionCo, CarreraCo[]>();

  for (const p of data.programas) {
    bySlug.set(p.slug, p);
    if (p.sugerido_ficha) {
      fichaBySlug.set(p.slug, p);
      fichas.push(p);
      const bucket = fichasPorNivel.get(p.nivel_formacion);
      if (bucket) bucket.push(p);
      else fichasPorNivel.set(p.nivel_formacion, [p]);
    }
    if (p.sugerido_ranking) {
      rankings.push(p);
      const bucket = rankingsPorNivel.get(p.nivel_formacion);
      if (bucket) bucket.push(p);
      else rankingsPorNivel.set(p.nivel_formacion, [p]);
    }
  }

  const medianaPorNivel = new Map<
    NivelFormacionCo,
    { mediana_smmlv: number; mediana_cop_2026: number }
  >();
  const posicionPorSlug = new Map<string, { posicion: number; total: number }>();

  for (const [nivel, delNivel] of fichasPorNivel) {
    const valores = delNivel.map((p) => p.mediana_smmlv).sort((a, b) => a - b);
    const mid = Math.floor(valores.length / 2);
    const med =
      valores.length === 0
        ? 0
        : valores.length % 2 === 0
          ? Math.round(((valores[mid - 1] + valores[mid]) / 2) * 100) / 100
          : valores[mid];
    medianaPorNivel.set(nivel, {
      mediana_smmlv: med,
      mediana_cop_2026: Math.round(med * data.meta.smmlv_2026_cop),
    });

    const ordenadas = delNivel
      .slice()
      .sort(
        (a, b) =>
          b.mediana_smmlv - a.mediana_smmlv ||
          b.graduados_cotizantes - a.graduados_cotizantes ||
          a.slug.localeCompare(b.slug, "es")
      );
    const total = ordenadas.length;
    ordenadas.forEach((p, idx) => {
      posicionPorSlug.set(p.slug, { posicion: idx + 1, total });
    });
  }

  carrerasCache = {
    data,
    fichas,
    rankings,
    rankingsPorNivel,
    bySlug,
    fichaBySlug,
    medianaPorNivel,
    posicionPorSlug,
  };
  return carrerasCache;
}

function getCarrerasIesCache(): CarrerasIesDatasetCo {
  if (carrerasIesCache) return carrerasIesCache;
  const raw = readFileSync(join(process.cwd(), "data", "co", "carreras-ies.json"), "utf8");
  carrerasIesCache = JSON.parse(raw) as CarrerasIesDatasetCo;
  return carrerasIesCache;
}

export function getMetaCarrerasCo(): MetaCarrerasCo {
  return getCarrerasCache().data.meta;
}

export function getProgramasCo(): CarreraCo[] {
  return getCarrerasCache().data.programas;
}

/** Programas con ficha individual (`sugerido_ficha === true`). */
export function getFichasCarrerasCo(): CarreraCo[] {
  return getCarrerasCache().fichas;
}

/** Programas habilitados en rankings (`sugerido_ranking === true`). */
export function getRankingCarrerasCo(nivel?: NivelFormacionCo): CarreraCo[] {
  const cache = getCarrerasCache();
  return nivel ? (cache.rankingsPorNivel.get(nivel) ?? []) : cache.rankings;
}

export function getCarreraPorSlugCo(slug: string): CarreraCo | undefined {
  return getCarrerasCache().bySlug.get(slug);
}

export function getFichaPorSlugCo(slug: string): CarreraCo | undefined {
  return getCarrerasCache().fichaBySlug.get(slug);
}

export function getIesPorCarreraCo(slug: string): CarreraIesItemCo[] {
  return getCarrerasIesCache().por_programa[slug] ?? [];
}

export function getMetaIesCo() {
  return getCarrerasIesCache().meta;
}

export function medianaNivelCo(nivel: NivelFormacionCo): {
  mediana_smmlv: number;
  mediana_cop_2026: number;
} {
  return getCarrerasCache().medianaPorNivel.get(nivel) ?? { mediana_smmlv: 0, mediana_cop_2026: 0 };
}

export function posicionEnNivelCo(slug: string): {
  posicion: number;
  total: number;
} | null {
  return getCarrerasCache().posicionPorSlug.get(slug) ?? null;
}
