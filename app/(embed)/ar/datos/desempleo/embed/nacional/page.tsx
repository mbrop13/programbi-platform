import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedSimpleSeriesChart } from "@/components/datos/embeds/EmbedSimpleSeriesChart";
import desempleoFallback from "@/data/ar/desempleo.json";
import { tasaAr } from "@/lib/datos-ar/formato";
import type { DesempleoArData } from "@/lib/datos-ar/types";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Desempleo en Argentina — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedDesempleoArPage() {
  const data = desempleoFallback as DesempleoArData;
  const series = data.serie.map((p) => ({
    label: p.trimestre,
    value: p.tasaPct,
  }));
  const last = series.at(-1);

  return (
    <ChartEmbedShell
      chartId="ar-desempleo-nacional"
      dataset="desempleo"
      country="AR"
      eyebrow="Mercado laboral · Argentina"
      title="Tasa de desocupación en Argentina"
      subtitle="Total 31 aglomerados urbanos · EPH continua"
      sourceLabel="INDEC, EPH"
      canonicalPath="/ar/datos/desempleo"
    >
      <EmbedSimpleSeriesChart
        data={series}
        color="#0e7a55"
        fillColor="#d1fae5"
        unit="%"
        decimals={1}
        kpiLabel={last ? tasaAr(last.value) : undefined}
        kpiMeta={last ? `Trimestre ${last.label}` : undefined}
      />
    </ChartEmbedShell>
  );
}
