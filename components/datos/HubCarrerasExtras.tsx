"use client";

import * as React from "react";
import { Check, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { trackDatosCsvDownload, trackEventOnce } from "@/lib/analytics/marketing";
import { cn } from "@/lib/utils";
import b from "./vivo/Bloques.module.css";

export function DatosViewTracker({
  evento = "datos_view",
  params,
}: {
  evento?: string;
  params: Record<string, string | number | boolean>;
}) {
  const key = `${evento}:${JSON.stringify(params)}`;
  React.useEffect(() => {
    trackEventOnce(key, evento, params);
  }, [key, evento, params]);

  return null;
}

export function CsvDownloadButtons() {
  const handleDownload = (recurso: string) => {
    trackDatosCsvDownload({ recurso });
  };

  return (
    <div className="flex flex-wrap gap-2.5">
      <a
        href="/datos/carreras/csv/ranking-carreras.csv"
        download
        onClick={() => handleDownload("ranking-carreras")}
        className={b.chip}
      >
        <Download className="mr-2 size-4" aria-hidden="true" />
        ranking-carreras.csv
      </a>
      <a
        href="/datos/carreras/csv/carreras-instituciones.csv"
        download
        onClick={() => handleDownload("carreras-instituciones")}
        className={b.chip}
      >
        <Download className="mr-2 size-4" aria-hidden="true" />
        carreras-instituciones.csv
      </a>
    </div>
  );
}

export function ComoCitarBox({ cita }: { cita: string }) {
  const [copiado, setCopiado] = React.useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(cita);
      setCopiado(true);
      toast.success("Cita bibliográfica copiada");
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("No se pudo copiar la cita");
    }
  };

  return (
    <div className={cn(b.panel, b.citaCabeza)}>
      <div>
        <h3 className={b.tituloBloque}>Cómo citar este observatorio</h3>
        <p className={cn(b.textoCita, "mt-3")}>{cita}</p>
      </div>
      <button type="button" onClick={copiar} className={cn(b.copiar, b.claro)}>
        {copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copiado ? "Copiada" : "Copiar cita"}
      </button>
    </div>
  );
}
