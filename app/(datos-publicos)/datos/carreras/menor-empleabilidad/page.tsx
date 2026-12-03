import type { Metadata } from "next";
import { metadataPreset } from "@/lib/datos/seo-carreras";
import { VistaPreset } from "@/components/datos/VistaPreset";

export const dynamic = "force-static";
export const revalidate = false;

export function generateMetadata(): Metadata {
  return metadataPreset("menor-empleabilidad");
}

export default function MenorEmpleabilidadPage() {
  return <VistaPreset slug="menor-empleabilidad" />;
}
