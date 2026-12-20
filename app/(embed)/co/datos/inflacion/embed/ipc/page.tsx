import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedSimpleSeriesChart } from "@/components/datos/embeds/EmbedSimpleSeriesChart";
import { tasaCo } from "@/lib/datos-co/formato";
import { getInflacionCo } from "@/lib/datos-co/macro";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Inflación en Colombia (IPC 12m) — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedInflacionCoPage() {
  const data = getInflacionCo();
  const series = data.serie
    .filter((p) => p.var_12m_pct !== null)
    .slice(-120)
    .map((p) => ({
      label: p.periodo,
      value: p.var_12m_pct as number,
    }));
  const last = series.at(-1);

  return (
    <ChartEmbedShell
      chartId="co-inflacion-ipc"
      dataset="inflacion"
      country="CO"
      eyebrow="Inflación · Colombia"
      title="Inflación anual en Colombia (variación 12 meses)"
      subtitle="IPC DANE (base dic-2018 = 100)"
      sourceLabel="DANE, IPC Colombia"
      canonicalPath="/co/datos/inflacion"
    >
      <EmbedSimpleSeriesChart
        data={series}
        color="#b45309"
        fillColor="#fef3c7"
        unit="%"
        decimals={2}
        kpiLabel={last ? tasaCo(last.value, 2) : undefined}
        kpiMeta={last ? `Período ${last.label}` : undefined}
      />
    </ChartEmbedShell>
  );
}
