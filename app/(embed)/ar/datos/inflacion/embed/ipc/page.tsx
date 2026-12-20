import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedSimpleSeriesChart } from "@/components/datos/embeds/EmbedSimpleSeriesChart";
import inflacionFallback from "@/data/ar/inflacion.json";
import { periodoMesAr, tasaAr } from "@/lib/datos-ar/formato";
import type { InflacionArData } from "@/lib/datos-ar/types";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Inflación en Argentina (IPC) — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedInflacionArPage() {
  const data = inflacionFallback as InflacionArData;
  const series = data.serie
    .filter((p) => p.variacionMensual !== null)
    .slice(-24)
    .map((p) => ({
      label: periodoMesAr(p.mes, true),
      value: p.variacionMensual as number,
    }));
  const last = series.at(-1);

  return (
    <ChartEmbedShell
      chartId="ar-inflacion-ipc"
      dataset="inflacion"
      country="AR"
      eyebrow="Inflación · Argentina"
      title="Inflación mensual en Argentina (IPC)"
      subtitle="Últimos 24 meses · Nivel General Nacional (base dic-2016 = 100)"
      sourceLabel="INDEC, IPC"
      canonicalPath="/ar/datos/inflacion"
    >
      <EmbedSimpleSeriesChart
        data={series}
        type="bar"
        color="#ea580c"
        fillColor="#ffedd5"
        unit="%"
        decimals={1}
        kpiLabel={last ? tasaAr(last.value) : undefined}
        kpiMeta={last ? `Variación mensual (${last.label})` : undefined}
      />
    </ChartEmbedShell>
  );
}
