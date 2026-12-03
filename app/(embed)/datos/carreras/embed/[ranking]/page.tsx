import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmbedCarrerasAnalytics } from "@/components/datos/EmbedCarrerasAnalytics";
import { getMetaCarreras, getRankingCarreras, TIPO_ETIQUETAS } from "@/lib/datos/carreras";
import { pesos, porcentaje } from "@/lib/datos/formato";
import { filasPreset, PRESETS_MAP, PRESET_SLUGS, type PresetSlug } from "@/lib/datos/presets";

export const dynamic = "force-static";
export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ ranking: "general" }, ...PRESET_SLUGS.map((ranking) => ({ ranking }))];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ranking: string }>;
}): Promise<Metadata> {
  const { ranking } = await params;
  const esPreset = ranking in PRESETS_MAP;
  if (ranking !== "general" && !esPreset) notFound();
  const titulo = esPreset
    ? `${PRESETS_MAP[ranking as PresetSlug].tituloCorto} — Embed ProgramBI`
    : "Ranking de carreras en Chile — Embed ProgramBI";
  return {
    title: { absolute: titulo },
    robots: { index: false, follow: true },
  };
}

export default async function EmbedRankingPage({
  params,
}: {
  params: Promise<{ ranking: string }>;
}) {
  const { ranking } = await params;
  const esPreset = ranking in PRESETS_MAP;
  if (ranking !== "general" && !esPreset) notFound();

  const meta = getMetaCarreras();
  const slug = esPreset ? (ranking as PresetSlug) : "mejor-pagadas";
  const def = PRESETS_MAP[slug];
  const filas = esPreset
    ? filasPreset(slug).slice(0, 10)
    : getRankingCarreras()
        .filter((r) => r.ing4 !== null)
        .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
        .slice(0, 10)
        .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));

  const backUrl =
    ranking === "general"
      ? "https://www.programbi.com/datos/carreras"
      : `https://www.programbi.com/datos/carreras/${slug}`;

  return (
    <div className="min-h-screen bg-white p-4 text-slate-900 sm:p-5">
      <EmbedCarrerasAnalytics rankingSlug={ranking} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
            Edición {meta.edicion} · pesos de septiembre de 2026
          </p>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">
            {ranking === "general" ? "Carreras mejor pagadas en Chile" : def.h1}
          </h1>
        </div>
        <a
          href={backUrl}
          target="_blank"
          rel="noopener"
          className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
        >
          Ver ranking completo en ProgramBI
        </a>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-600">
              <th className="px-2.5 py-2 font-semibold">#</th>
              <th className="px-2.5 py-2 font-semibold">Carrera</th>
              <th className="px-2.5 py-2 font-semibold">Tipo</th>
              <th className="px-2.5 py-2 text-right font-semibold">{def.columnaExtraLabel}</th>
              <th className="px-2.5 py-2 text-right font-semibold">Sueldo 4.º año</th>
              <th className="px-2.5 py-2 text-right font-semibold">Emp. 1.er año</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filas.map((f, idx) => (
              <tr key={`${f.slug}-${f.tipo}`}>
                <td className="px-2.5 py-2 text-slate-500">{idx + 1}</td>
                <td className="px-2.5 py-2 font-medium text-slate-900">
                  <a
                    href={`https://www.programbi.com/datos/carreras/${f.slug}`}
                    target="_blank"
                    rel="noopener"
                    className="hover:text-blue-700 hover:underline"
                  >
                    {f.nombre}
                  </a>
                </td>
                <td className="px-2.5 py-2 text-slate-600">{TIPO_ETIQUETAS[f.tipo].corto}</td>
                <td className="px-2.5 py-2 text-right font-semibold tabular-nums text-slate-900">
                  {f.textoMetrica}
                </td>
                <td className="px-2.5 py-2 text-right tabular-nums text-slate-700">
                  {pesos(f.ing4)}
                </td>
                <td className="px-2.5 py-2 text-right tabular-nums text-slate-700">
                  {porcentaje(f.emp1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
        <span>
          Fuente: www.mifuturo.cl (SIES, Mineduc), edición {meta.edicion} · Elaboración propia
        </span>
        <a
          href={backUrl}
          target="_blank"
          rel="noopener"
          className="font-semibold text-blue-700 hover:underline"
        >
          programbi.com/datos/carreras
        </a>
      </footer>
    </div>
  );
}
