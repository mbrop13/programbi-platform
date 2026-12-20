"use client";

import { useEffect, useState } from "react";
import { Check, Code2, Copy, X } from "lucide-react";
import {
  trackDatosEmbedCopy,
  trackDatosEmbedOpen,
} from "@/lib/analytics/marketing";

export function EmbedRankingDialog({
  rankingSlug,
  titulo,
  abierto,
  onCerrar,
}: {
  rankingSlug: string;
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    trackDatosEmbedOpen({
      chart_id: `carreras-ranking-${rankingSlug}`,
      dataset: "carreras",
      country: "CL",
      page_path:
        rankingSlug === "general"
          ? "/datos/carreras"
          : `/datos/carreras/${rankingSlug}`,
    });
  }, [abierto, rankingSlug]);

  if (!abierto) return null;

  const embedUrl = `https://www.programbi.com/datos/carreras/embed/${rankingSlug}`;
  const iframeCode = `<iframe src="${embedUrl}" title="${titulo} — ProgramBI (SIES 2026-2027)" width="100%" height="560" style="border:1px solid #e5e7eb;border-radius:12px;" loading="lazy"></iframe>`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopiado(true);
      trackDatosEmbedCopy({
        seccion: "carreras",
        recurso: rankingSlug,
        chart_id: `carreras-ranking-${rankingSlug}`,
        dataset: "carreras",
        country: "CL",
        page_path:
          rankingSlug === "general"
            ? "/datos/carreras"
            : `/datos/carreras/${rankingSlug}`,
      });
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Clipboard fallback no-op
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-xl rounded-2xl border border-line bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h3 id="embed-dialog-title" className="text-lg font-bold text-foreground">
              Insertar ranking en tu sitio o medio
            </h3>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-wash hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Copia este código HTML para incrustar el Top 10 actualizado (edición 2026-2027, pesos de
          septiembre de 2026) con atribución automática a mifuturo.cl y ProgramBI.
        </p>

        <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-wash p-3 text-xs leading-relaxed text-foreground">
          <code>{iframeCode}</code>
        </pre>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <a
            href={`/datos/carreras/embed/${rankingSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
          >
            Abrir vista embed en pestaña nueva
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-foreground hover:bg-wash"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={copiar}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiado ? "Código copiado" : "Copiar HTML"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
