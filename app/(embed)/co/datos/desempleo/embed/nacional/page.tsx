import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedSimpleSeriesChart } from "@/components/datos/embeds/EmbedSimpleSeriesChart";
import { tasaCo } from "@/lib/datos-co/formato";
import { getDesempleoCo } from "@/lib/datos-co/macro";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Desempleo en Colombia — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedDesempleoCoPage() {
  const data = getDesempleoCo();
  const series = data.nacional.slice(-120).map((p) => ({
    label: p.periodo,
    value: p.tasa_desocupacion_pct,
  }));
  const last = series.at(-1);

  return (
    <ChartEmbedShell
      chartId="co-desempleo-nacional"
      dataset="desempleo"
      country="CO"
      eyebrow="Mercado laboral · Colombia"
      title="Tasa de desocupación nacional en Colombia"
      subtitle="Últimos 10 años · Gran Encuesta Integrada de Hogares (GEIH)"
      sourceLabel="DANE, GEIH"
      canonicalPath="/co/datos/desempleo"
    >
      <EmbedSimpleSeriesChart
        data={series}
        color="#0e7a55"
        fillColor="#d1fae5"
        unit="%"
        decimals={1}
        kpiLabel={last ? tasaCo(last.value) : undefined}
        kpiMeta={last ? `Período ${last.label}` : undefined}
      />
    </ChartEmbedShell>
  );
}
