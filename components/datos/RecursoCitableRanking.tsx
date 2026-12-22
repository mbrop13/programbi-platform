"use client";

import { useState } from "react";
import { Check, Code2, Copy, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackDatosCsvDownload } from "@/lib/analytics/marketing";
import { EmbedRankingDialog } from "./EmbedRankingDialog";
import s from "./vivo/Bloques.module.css";
import v from "./vivo/vivo.module.css";

export function RecursoCitableRanking({
  rankingSlug,
  titulo,
  urlPath,
  csvPath,
  edicion = "2026-2027",
}: {
  rankingSlug: string;
  titulo: string;
  urlPath: string;
  csvPath: string;
  edicion?: string;
}) {
  const [citadoCopiado, setCitadoCopiado] = useState(false);
  const [embedAbierto, setEmbedAbierto] = useState(false);

  const urlCompleta = `https://www.programbi.com${urlPath}`;
  const textoCita = `ProgramBI (${edicion}). ${titulo}. Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc), edición ${edicion}. Disponible en: ${urlCompleta}`;

  async function copiarCita() {
    try {
      await navigator.clipboard.writeText(textoCita);
      setCitadoCopiado(true);
      setTimeout(() => setCitadoCopiado(false), 2500);
    } catch {
      // Clipboard fallback no-op
    }
  }

  return (
    <section
      aria-labelledby="recurso-citable-titulo"
      className={cn(s.panel, s.cita)}
    >
      <div className={s.citaCabeza}>
        <div>
          <h2 id="recurso-citable-titulo" className={v.titular2}>
            Descarga los datos o cita este ranking
          </h2>
          <p className={s.entrada}>
            Recurso abierto con datos oficiales SIES {edicion} (pesos de septiembre de 2026).
          </p>
        </div>

        <div className={s.ctaAcciones}>
          <a
            href={csvPath}
            download
            onClick={() => trackDatosCsvDownload({ recurso: rankingSlug, page_path: urlPath })}
            className={v.boton}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Descargar CSV
          </a>

          <button
            type="button"
            onClick={() => setEmbedAbierto(true)}
            className={cn(v.boton, s.claro)}
            data-suave
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            Insertar tabla (embed)
          </button>
        </div>
      </div>

      <div className={s.citaCaja}>
        <h3>Cómo citar esta tabla</h3>
        <p className={s.textoCita}>{textoCita}</p>
        <button type="button" onClick={copiarCita} className={s.copiar}>
          {citadoCopiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{citadoCopiado ? "Cita copiada" : "Copiar cita"}</span>
        </button>
      </div>

      <EmbedRankingDialog
        rankingSlug={rankingSlug}
        titulo={titulo}
        abierto={embedAbierto}
        onCerrar={() => setEmbedAbierto(false)}
      />
    </section>
  );
}
