"use client";

import { useState } from "react";
import { Check, Code2, Copy, Download, Quote } from "lucide-react";
import { trackDatosCsvDownload } from "@/lib/analytics/marketing";
import { EmbedRankingDialog } from "./EmbedRankingDialog";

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
      className="mt-10 rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="recurso-citable-titulo" className="text-lg font-bold text-foreground">
            Descarga los datos o cita este ranking
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Recurso abierto con datos oficiales SIES {edicion} (pesos de septiembre de 2026).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={csvPath}
            download
            onClick={() => trackDatosCsvDownload({ recurso: rankingSlug, page_path: urlPath })}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line-strong bg-wash px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-white"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Descargar CSV
          </a>

          <button
            type="button"
            onClick={() => setEmbedAbierto(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            Insertar tabla (embed)
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-wash p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
            Cómo citar esta tabla
          </span>
          <button
            type="button"
            onClick={copiarCita}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-medium text-foreground hover:bg-wash"
          >
            {citadoCopiado ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {citadoCopiado ? "Cita copiada" : "Copiar cita"}
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-foreground">{textoCita}</p>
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
