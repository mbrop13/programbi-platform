import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedIpcChart } from "@/components/datos/embeds/EmbedIpcChart";
import { getIpcSeries } from "@/lib/datos/ipc";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Evolución del IPC en Chile — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedIpcChilePage() {
  const serie = getIpcSeries();

  return (
    <ChartEmbedShell
      chartId="ipc-chile"
      dataset="inflacion"
      country="CL"
      eyebrow="Inflación · Chile"
      title="Evolución oficial del IPC en Chile"
      subtitle="Serie mensual INE (Base 2023 = 100)"
      sourceLabel="INE, IPC base 2023"
      canonicalPath="/datos/inflacion"
    >
      <EmbedIpcChart serie={serie} />
    </ChartEmbedShell>
  );
}
