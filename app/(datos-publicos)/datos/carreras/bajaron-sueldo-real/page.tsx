import type { Metadata } from "next";
import { metadataPreset } from "@/lib/datos/seo-carreras";
import { VistaPreset } from "@/components/datos/VistaPreset";

export const dynamic = "force-static";
export const revalidate = false;

export function generateMetadata(): Metadata {
  return metadataPreset("bajaron-sueldo-real");
}

export default function BajaronSueldoRealPage() {
  return <VistaPreset slug="bajaron-sueldo-real" />;
}
