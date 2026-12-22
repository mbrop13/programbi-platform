import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PlantillaDescarga from "@/components/marketing/PlantillaDescarga";
import { configLeadCarrera, LEAD_CARRERAS_ENABLED } from "@/config/carreras-lead";
import { PLANTILLAS_DATOS_CARRERAS } from "@/lib/leads-magnet";
import { cn } from "@/lib/utils";
import s from "./vivo/Bloques.module.css";
import v from "./vivo/vivo.module.css";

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
      data-slot="bloque"
      aria-labelledby="comparador-carreras-excel-titulo"
      className={cn("ring-0", s.panel, s.descarga)}
    >
      <CardHeader>
        <CardTitle
          id="comparador-carreras-excel-titulo"
          className={s.tituloBloque}
        >
          Comparador de carreras en Excel (.xlsx)
        </CardTitle>
        <CardDescription className={s.ctaTexto}>
          Compara sueldo, empleabilidad y costo de hasta 3 carreras lado a lado con los mismos datos
          oficiales de esta página.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PlantillaDescarga
          pais={pais}
          country={pais}
          location={`datos_carreras:${pageKey}`}
          page={pagina}
          leadType="datos_lead"
          recurso={plantilla.recurso}
          archivoUrl={plantilla.archivoUrl}
          nombreArchivo={plantilla.nombreArchivo}
          className={v.boton}
          label="Descargar comparador (.xlsx)"
          course={cfg.courseName}
          courseSlug={cfg.courseInterest}
          mostrarWhatsappAlternativo
          whatsappLabel="Pedir comparador por WhatsApp"
        />
        {cfg.guiaHref && cfg.guiaLabel ? (
          <p>
            ¿Quieres dar el salto a datos? Revisa nuestra guía:{" "}
            <Link href={cfg.guiaHref} className={s.enlace}>
              {cfg.guiaLabel}
            </Link>
            .
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
