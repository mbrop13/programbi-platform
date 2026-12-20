import type { Metadata } from "next";
import { ChartEmbedShell } from "@/components/datos/embeds/ChartEmbedShell";
import { EmbedScatterCarreras } from "@/components/datos/embeds/EmbedScatterCarreras";
import { getMetaCarreras, getRankingCarreras } from "@/lib/datos/carreras";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: { absolute: "Mapa sueldo vs. empleabilidad — Embed ProgramBI" },
  robots: { index: false, follow: true },
};

export default function EmbedScatterCarrerasPage() {
  const meta = getMetaCarreras();
  const items = getRankingCarreras();

  return (
    <ChartEmbedShell
      chartId="carreras-mapa-sueldo-empleabilidad"
      dataset="carreras"
      country="CL"
      eyebrow={`Carreras en Chile · Edición ${meta.edicion}`}
      title="Mapa sueldo vs. empleabilidad"
      subtitle="Ingreso bruto 4.º año vs. empleabilidad 1.er año (pesos de septiembre de 2026)"
      sourceLabel={`mifuturo.cl (SIES, Mineduc), edición ${meta.edicion}`}
      canonicalPath="/datos/carreras"
    >
      <EmbedScatterCarreras items={items} />
    </ChartEmbedShell>
  );
}
