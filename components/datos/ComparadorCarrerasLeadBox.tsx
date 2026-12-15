import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PlantillaDescarga from "@/components/marketing/PlantillaDescarga";
import { configLeadCarrera, LEAD_CARRERAS_ENABLED } from "@/config/carreras-lead";
import { PLANTILLAS_DATOS_CARRERAS } from "@/lib/leads-magnet";

interface Props {
  pais: "cl" | "pe" | "co";
  pageKey: string;
  pagina: string;
  area?: string;
}

export function ComparadorCarrerasLeadBox({ pais, pageKey, pagina, area }: Props) {
  if (!LEAD_CARRERAS_ENABLED) return null;

  const cfg = configLeadCarrera(pageKey, area);
  const plantilla =
    pais === "pe"
      ? PLANTILLAS_DATOS_CARRERAS.comparadorPeru
      : pais === "co"
        ? PLANTILLAS_DATOS_CARRERAS.comparadorColombia
        : PLANTILLAS_DATOS_CARRERAS.comparadorChile;

  return (
    <Card
      aria-labelledby="comparador-carreras-excel-titulo"
      className="gap-3 rounded-xl border border-border bg-card py-5 shadow-xs ring-0"
    >
      <CardHeader className="px-6 pb-0">
        <CardTitle
          id="comparador-carreras-excel-titulo"
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground"
        >
          <FileSpreadsheet className="size-4 text-blue-700" aria-hidden="true" />
          Comparador de carreras en Excel (.xlsx)
        </CardTitle>
        <CardDescription>
          Compara sueldo, empleabilidad y costo de hasta 3 carreras lado a lado con los mismos datos
          oficiales de esta página.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 px-6">
        <PlantillaDescarga
          pais={pais}
          country={pais}
          location={`datos_carreras:${pageKey}`}
          page={pagina}
          leadType="datos_lead"
          recurso={plantilla.recurso}
          archivoUrl={plantilla.archivoUrl}
          nombreArchivo={plantilla.nombreArchivo}
          label="Descargar comparador (.xlsx)"
          course={cfg.courseName}
          courseSlug={cfg.courseInterest}
          mostrarWhatsappAlternativo
          whatsappLabel="Pedir comparador por WhatsApp"
        />
        {cfg.guiaHref && cfg.guiaLabel ? (
          <p className="text-xs text-muted-foreground">
            ¿Quieres dar el salto a datos? Revisa nuestra guía:{" "}
            <Link href={cfg.guiaHref} className="font-semibold text-blue-700 hover:underline">
              {cfg.guiaLabel}
            </Link>
            .
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
