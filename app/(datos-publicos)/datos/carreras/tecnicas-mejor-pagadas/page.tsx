import type { Metadata } from "next";
import { metadataPreset } from "@/lib/datos/seo-carreras";
import { VistaPreset } from "@/components/datos/VistaPreset";

export const dynamic = "force-static";
export const revalidate = false;

export function generateMetadata(): Metadata {
  return metadataPreset("tecnicas-mejor-pagadas");
}

export default function TecnicasMejorPagadasPage() {
  return <VistaPreset slug="tecnicas-mejor-pagadas" />;
}
