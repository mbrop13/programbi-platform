import {
  esFichaIndexable,
  getCarreras,
  getRankingCarreras,
  tipoPrincipalDeCarrera,
  type CarreraRecord,
  type RankingItem,
  type TipoIesKey,
} from "./carreras";
import { semestres } from "./formato";

export interface CarreraParecida {
  slug: string;
  nombre: string;
  area: string;
  tipo: TipoIesKey;
  ing4: number | null;
  emp1: number | null;
  dur_real: number | null;
  arancel_med: number | null;
  diferencias: string[];
}

function calcularDiferencias(ref: RankingItem, cand: RankingItem): string[] {
  const diffs: string[] = [];
  if (ref.dur_real && cand.dur_real) {
    const dSem = Math.round((cand.dur_real - ref.dur_real) * 10) / 10;
    if (Math.abs(dSem) >= 0.5) {
      diffs.push(`${dSem > 0 ? "+" : "−"}${semestres(Math.abs(dSem))}`);
    }
  }
  if (ref.arancel_med && cand.arancel_med) {
    const pct = Math.round(((cand.arancel_med - ref.arancel_med) / ref.arancel_med) * 100);
    if (Math.abs(pct) >= 5) {
      diffs.push(`arancel ${pct > 0 ? "+" : "−"}${Math.abs(pct)} %`);
    }
  }
  if (ref.emp1 !== null && cand.emp1 !== null) {
    const pp = Math.round((cand.emp1 - ref.emp1) * 1000) / 10;
    if (Math.abs(pp) >= 2) {
      diffs.push(`${pp > 0 ? "+" : "−"}${Math.abs(pp).toFixed(1).replace(".", ",")} pp. empleo`);
    }
  }
  return diffs.slice(0, 2);
}

function scoreDist(ref: RankingItem, c: RankingItem): number {
  const ingDiff = ref.ing4 && c.ing4 ? Math.abs(c.ing4 - ref.ing4) / ref.ing4 : 1;
  const empDiff = ref.emp1 !== null && c.emp1 !== null ? Math.abs(c.emp1 - ref.emp1) : 0.3;
  return ingDiff * 0.7 + empDiff * 0.3;
}

function baseSimilaresItems(ref: RankingItem, ranking: RankingItem[]): RankingItem[] {
  const candidatosArea = ranking.filter(
    (r) => r.slug !== ref.slug && r.tipo === ref.tipo && r.area === ref.area && r.ing4 !== null
  );
  const candidatosAreaOtrosTipos = ranking.filter(
    (r) => r.slug !== ref.slug && r.tipo !== ref.tipo && r.area === ref.area && r.ing4 !== null
  );

  let dentro15 = candidatosArea
    .filter((c) => ref.ing4 && c.ing4 && Math.abs(c.ing4 - ref.ing4) / ref.ing4 <= 0.15)
    .sort((a, b) => scoreDist(ref, a) - scoreDist(ref, b));

  if (dentro15.length < 5) {
    const extraCross = candidatosAreaOtrosTipos
      .filter(
        (c) =>
          !dentro15.some((d) => d.slug === c.slug) &&
          ref.ing4 &&
          c.ing4 &&
          Math.abs(c.ing4 - ref.ing4) / ref.ing4 <= 0.12
      )
      .sort((a, b) => scoreDist(ref, a) - scoreDist(ref, b));
    dentro15 = [...dentro15, ...extraCross];
  }

  if (dentro15.length < 4) {
    const extra = candidatosArea
      .filter((c) => !dentro15.some((d) => d.slug === c.slug))
      .sort((a, b) => scoreDist(ref, a) - scoreDist(ref, b));
    dentro15 = [...dentro15, ...extra];
  }
  if (dentro15.length < 4) {
    const extraAreaOtros = candidatosAreaOtrosTipos
      .filter((c) => !dentro15.some((d) => d.slug === c.slug))
      .sort((a, b) => scoreDist(ref, a) - scoreDist(ref, b));
    dentro15 = [...dentro15, ...extraAreaOtros];
  }
  if (dentro15.length < 4) {
    const mismoTipo = ranking
      .filter(
        (r) =>
          r.slug !== ref.slug &&
          r.tipo === ref.tipo &&
          r.ing4 !== null &&
          !dentro15.some((d) => d.slug === r.slug)
      )
      .sort((a, b) => scoreDist(ref, a) - scoreDist(ref, b));
    dentro15 = [...dentro15, ...mismoTipo];
  }

  return dentro15.slice(0, 6);
}

function menosAnosItems(ref: RankingItem, ranking: RankingItem[]): RankingItem[] {
  if (!ref.ing4 || !ref.dur_real) return [];
  return ranking
    .filter(
      (c) =>
        c.slug !== ref.slug &&
        c.ing4 !== null &&
        c.dur_real !== null &&
        c.dur_real < ref.dur_real! - 0.4 &&
        Math.abs(c.ing4 - ref.ing4!) / ref.ing4! <= 0.1
    )
    .sort((a, b) => (a.dur_real ?? 99) - (b.dur_real ?? 99))
    .slice(0, 4);
}

function toCarreraParecida(ref: RankingItem, c: RankingItem): CarreraParecida {
  return {
    slug: c.slug,
    nombre: c.nombre,
    area: c.area,
    tipo: c.tipo,
    ing4: c.ing4,
    emp1: c.emp1,
    dur_real: c.dur_real,
    arancel_med: c.arancel_med,
    diferencias: calcularDiferencias(ref, c),
  };
}

const MIN_PEER_INLINKS = 3;
let cachedSimilaresPorFicha: Map<string, RankingItem[]> | null = null;

function getSimilaresBalanceados(): Map<string, RankingItem[]> {
  if (cachedSimilaresPorFicha) return cachedSimilaresPorFicha;

  const ranking = getRankingCarreras();
  const indexables = getCarreras().filter(esFichaIndexable);
  const rankingPorTipo = new Map<TipoIesKey, RankingItem[]>();
  for (const tipo of ["u", "ip", "cft"] as const) {
    rankingPorTipo.set(
      tipo,
      ranking
        .filter((r) => r.tipo === tipo && r.ing4 !== null)
        .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    );
  }

  const refPorSlug = new Map<string, RankingItem>();
  const tipoPorSlug = new Map<string, TipoIesKey>();
  const similaresPorSlug = new Map<string, RankingItem[]>();
  const enlacesPorSlug = new Map<string, Set<string>>();
  const peerInlinks = new Map<string, Set<string>>();

  for (const c of indexables) {
    peerInlinks.set(c.slug, new Set());
  }

  for (const c of indexables) {
    const tipo = tipoPrincipalDeCarrera(c)?.key ?? "u";
    const ref =
      ranking.find((r) => r.slug === c.slug && r.tipo === tipo) ??
      ranking.find((r) => r.slug === c.slug);
    if (!ref) continue;

    refPorSlug.set(c.slug, ref);
    tipoPorSlug.set(c.slug, tipo);

    const sims = baseSimilaresItems(ref, ranking);
    const ma = menosAnosItems(ref, ranking);
    const delTipo = rankingPorTipo.get(tipo) ?? [];
    const idx = delTipo.findIndex((r) => r.slug === c.slug);
    const ant = idx > 0 ? delTipo[idx - 1] : null;
    const sig = idx >= 0 && idx < delTipo.length - 1 ? delTipo[idx + 1] : null;

    similaresPorSlug.set(c.slug, sims);
    const outTargets = new Set<string>([
      ...sims.map((s) => s.slug),
      ...ma.map((m) => m.slug),
      ...(ant ? [ant.slug] : []),
      ...(sig ? [sig.slug] : []),
    ]);
    enlacesPorSlug.set(c.slug, outTargets);

    for (const target of outTargets) {
      peerInlinks.get(target)?.add(c.slug);
    }
  }

  // Asegura al menos 3 enlaces entrantes entre pares para cada ficha indexable.
  for (const target of indexables) {
    const inSet = peerInlinks.get(target.slug);
    const targetRef = refPorSlug.get(target.slug);
    if (!inSet || !targetRef || inSet.size >= MIN_PEER_INLINKS) continue;

    const candidatos = indexables
      .filter((src) => {
        if (src.slug === target.slug) return false;
        const srcOut = enlacesPorSlug.get(src.slug);
        return Boolean(refPorSlug.get(src.slug)) && Boolean(srcOut) && !srcOut!.has(target.slug);
      })
      .map((src) => {
        const srcRef = refPorSlug.get(src.slug)!;
        const mismaArea = srcRef.area === targetRef.area ? 0 : 2;
        const mismoTipo = srcRef.tipo === targetRef.tipo ? 0 : 1;
        return {
          src,
          srcRef,
          tier: mismaArea + mismoTipo,
          dist: scoreDist(srcRef, targetRef),
        };
      })
      .sort((a, b) => a.tier - b.tier || a.dist - b.dist);

    for (const { src } of candidatos) {
      if (inSet.size >= MIN_PEER_INLINKS) break;
      const srcSims = similaresPorSlug.get(src.slug);
      const srcOut = enlacesPorSlug.get(src.slug);
      if (!srcSims || !srcOut) continue;

      if (srcSims.length >= 6) {
        let replaceIdx = -1;
        for (let i = srcSims.length - 1; i >= 0; i--) {
          const candIn = peerInlinks.get(srcSims[i].slug);
          if (candIn && candIn.size >= MIN_PEER_INLINKS + 1) {
            replaceIdx = i;
            break;
          }
        }
        if (replaceIdx >= 0) {
          const removed = srcSims[replaceIdx];
          srcSims[replaceIdx] = targetRef;
          // Si estaba solo por `similares`, libera el inlink al reemplazar.
          const maRemoved = menosAnosItems(refPorSlug.get(src.slug)!, ranking).some(
            (m) => m.slug === removed.slug
          );
          const delTipo = rankingPorTipo.get(tipoPorSlug.get(src.slug)!) ?? [];
          const idx = delTipo.findIndex((r) => r.slug === src.slug);
          const antSig =
            (idx > 0 && delTipo[idx - 1]?.slug === removed.slug) ||
            (idx >= 0 && idx < delTipo.length - 1 && delTipo[idx + 1]?.slug === removed.slug);
          if (!maRemoved && !antSig) {
            srcOut.delete(removed.slug);
            peerInlinks.get(removed.slug)?.delete(src.slug);
          }
        } else {
          srcSims.push(targetRef);
        }
      } else {
        srcSims.push(targetRef);
      }

      srcOut.add(target.slug);
      inSet.add(src.slug);
    }
  }

  const out = new Map<string, RankingItem[]>();
  for (const [slug, sims] of similaresPorSlug.entries()) {
    const tipo = tipoPorSlug.get(slug) ?? "u";
    out.set(`${slug}:${tipo}`, sims);
  }
  cachedSimilaresPorFicha = out;
  return out;
}

/**
 * 4–6 carreras de la misma área y tipo con ingreso 4.º año dentro de ±15 %,
 * ordenadas por cercanía de ingreso y empleabilidad (§5.0).
 * Si no hay suficientes en ±15 % dentro de la misma área, amplía manteniendo área+tipo
 * y garantiza un piso mínimo de enlaces entrantes para evitar fichas huérfanas.
 */
export function carrerasParecidas(carrera: CarreraRecord, tipoForzado?: TipoIesKey): {
  similares: CarreraParecida[];
  menosAnos: CarreraParecida[];
} {
  const principal = tipoPrincipalDeCarrera(carrera);
  const tipo = tipoForzado ?? principal?.key ?? "u";
  const ranking = getRankingCarreras();
  const ref =
    ranking.find((r) => r.slug === carrera.slug && r.tipo === tipo) ??
    ranking.find((r) => r.slug === carrera.slug);

  if (!ref) return { similares: [], menosAnos: [] };

  const balanceados =
    tipo === (principal?.key ?? "u")
      ? getSimilaresBalanceados().get(`${carrera.slug}:${tipo}`)
      : undefined;
  const similaresItems = balanceados ?? baseSimilaresItems(ref, ranking);

  const similares: CarreraParecida[] = similaresItems.map((c) => toCarreraParecida(ref, c));
  const menosAnos: CarreraParecida[] = menosAnosItems(ref, ranking).map((c) =>
    toCarreraParecida(ref, c)
  );

  return { similares, menosAnos };
}
