"use client";

import Link from "@/components/datos/EnlaceNavegacionDatos";
import { trackDatosCarreraClick } from "@/lib/analytics/marketing";
import { TIPO_ETIQUETAS, type RankingItem } from "@/lib/datos/carreras-tipos";
import { pesos, porcentaje, puntos, variacionPorcentual } from "@/lib/datos/formato";
import { cn } from "@/lib/utils";

export type Top10ColumnaTipo = "ing4" | "emp1" | "crec" | "empDelta" | "arancel";

const ETIQUETA_COLUMNA: Record<Top10ColumnaTipo, string> = {
  ing4: "Sueldo 4.º año",
  emp1: "Empleabilidad 1.er año",
  crec: "Var. real 5 años",
  empDelta: "Var. empleabilidad",
  arancel: "Arancel anual",
};

function formatearMetricaPrincipal(item: RankingItem, tipo: Top10ColumnaTipo): string {
  switch (tipo) {
    case "ing4":
      return item.ing4 !== null ? pesos(item.ing4) : "Sin dato";
    case "emp1":
      return item.emp1 !== null ? porcentaje(item.emp1) : "Sin dato";
    case "crec":
      return item.yoy_real_4 !== null ? variacionPorcentual(item.yoy_real_4) : "Sin dato";
    case "empDelta":
      return item.emp1_delta_2017 !== null ? puntos(item.emp1_delta_2017) : "Sin dato";
    case "arancel":
      return item.arancel_med !== null ? pesos(item.arancel_med) : "Sin dato";
  }
}

function resumenMovil(item: RankingItem, tipoColumna: Top10ColumnaTipo): string {
  const partes: string[] = [];
  if (tipoColumna !== "ing4") {
    partes.push(`Sueldo 4.º: ${item.ing4 !== null ? pesos(item.ing4) : "Sin dato"}`);
  }
  if (tipoColumna !== "emp1") {
    partes.push(`Empleo 1.er: ${item.emp1 !== null ? porcentaje(item.emp1) : "Sin dato"}`);
  }
  if (tipoColumna !== "arancel") {
    partes.push(`Arancel: ${item.arancel_med !== null ? pesos(item.arancel_med) : "Sin dato"}`);
  }
  return partes.join(" · ");
}

export function Top10Directo({
  filas,
  fraseRespuesta,
  tipoColumna = "ing4",
  rankingSlug,
}: {
  filas: RankingItem[];
  fraseRespuesta: string;
  tipoColumna?: Top10ColumnaTipo;
  rankingSlug: string;
}) {
  const top10 = filas.slice(0, 10);
  const labelPrincipal = ETIQUETA_COLUMNA[tipoColumna];

  const handleClick = (item: RankingItem, pos: number) => {
    trackDatosCarreraClick({
      ranking: rankingSlug,
      carrera_slug: item.slug,
      posicion: pos,
      tipo: item.tipo,
      page_path:
        typeof window !== "undefined" ? window.location.pathname : `/datos/carreras/${rankingSlug}`,
    });
  };

  return (
    <section
      aria-labelledby="top10-directo-titulo"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
    >
      <div className="space-y-2 border-b border-border bg-blue-50/60 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="top10-directo-titulo"
            className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl"
          >
            Respuesta directa: Top 10
          </h2>
          <span className="inline-flex items-center rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-blue-800">
            Cifras oficiales SIES
          </span>
        </div>
        <p className="max-w-4xl text-sm leading-relaxed text-foreground/90 sm:text-base">
          {fraseRespuesta}
        </p>
      </div>

      {top10.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-6">
          No hay carreras con datos disponibles para este criterio en la edición vigente.
        </div>
      ) : (
        <table className="w-full table-fixed border-collapse text-left text-sm sm:table-auto">
          <thead className="border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground">
            <tr>
              <th scope="col" className="w-10 px-3 py-2.5 text-center sm:w-12 sm:px-4">
                #
              </th>
              <th scope="col" className="px-2 py-2.5 sm:px-4">
                Carrera
              </th>
              <th scope="col" className="w-28 px-3 py-2.5 text-right sm:w-auto sm:px-4">
                {labelPrincipal}
              </th>
              {tipoColumna !== "ing4" ? (
                <th scope="col" className="hidden px-4 py-2.5 text-right md:table-cell">
                  Sueldo 4.º año
                </th>
              ) : null}
              {tipoColumna !== "emp1" ? (
                <th scope="col" className="hidden px-4 py-2.5 text-right md:table-cell">
                  Empleabilidad 1.er año
                </th>
              ) : null}
              {tipoColumna !== "arancel" ? (
                <th scope="col" className="hidden px-4 py-2.5 text-right lg:table-cell">
                  Arancel anual
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/80">
            {top10.map((r, idx) => {
              const pos = idx + 1;
              const href = `/datos/carreras/${r.slug}${r.tipo !== "u" ? `#tipo-${r.tipo}` : ""}`;
              return (
                <tr key={`${r.slug}-${r.tipo}`} className="transition-colors hover:bg-muted/35">
                  <td
                    className={cn(
                      "px-3 py-3 text-center font-display text-sm font-extrabold tabular-nums sm:px-4",
                      pos <= 3 ? "text-blue-700" : "text-muted-foreground"
                    )}
                  >
                    {pos}
                  </td>
                  <td className="min-w-0 px-2 py-3 sm:px-4">
                    <Link
                      href={href}
                      onClick={() => handleClick(r, pos)}
                      className="inline-block font-semibold text-foreground underline-offset-4 hover:text-blue-700 hover:underline"
                    >
                      {r.nombre}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {TIPO_ETIQUETAS[r.tipo].corto} · {r.area}
                    </p>
                    <p className="mt-1 text-xs text-foreground/75 tabular-nums md:hidden">
                      {resumenMovil(r, tipoColumna)}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right font-display font-bold text-foreground tabular-nums sm:px-4">
                    {formatearMetricaPrincipal(r, tipoColumna)}
                  </td>
                  {tipoColumna !== "ing4" ? (
                    <td className="hidden px-4 py-3 text-right text-foreground tabular-nums md:table-cell">
                      {r.ing4 !== null ? pesos(r.ing4) : "Sin dato"}
                    </td>
                  ) : null}
                  {tipoColumna !== "emp1" ? (
                    <td className="hidden px-4 py-3 text-right text-foreground tabular-nums md:table-cell">
                      {r.emp1 !== null ? porcentaje(r.emp1) : "Sin dato"}
                    </td>
                  ) : null}
                  {tipoColumna !== "arancel" ? (
                    <td className="hidden px-4 py-3 text-right text-muted-foreground tabular-nums lg:table-cell">
                      {r.arancel_med !== null ? pesos(r.arancel_med) : "Sin dato"}
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
