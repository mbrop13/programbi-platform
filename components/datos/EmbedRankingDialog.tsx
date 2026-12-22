"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import {
  trackDatosEmbedCopy,
  trackDatosEmbedOpen,
} from "@/lib/analytics/marketing";
import s from "./vivo/Bloques.module.css";
import v from "./vivo/vivo.module.css";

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
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> nativo: Escape, foco atrapado y regreso del foco al botón que lo abrió.
  useEffect(() => {
    if (abierto) ref.current?.showModal();
    else ref.current?.close();
  }, [abierto]);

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
    <dialog ref={ref} className={s.dialogo} aria-labelledby="embed-dialog-title" onClose={onCerrar}>
      <div className={s.dialogoCabeza}>
        <h3 id="embed-dialog-title">Insertar ranking en tu sitio o medio</h3>
        <button type="button" onClick={onCerrar} aria-label="Cerrar ventana" className={s.cerrar}>
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p>
        Copia este código HTML para incrustar el Top 10 actualizado (edición 2026-2027, pesos de
        septiembre de 2026) con atribución automática a mifuturo.cl y ProgramBI.
      </p>
      <pre>
        <code>{iframeCode}</code>
      </pre>
      <div className={s.cierre}>
        <button type="button" onClick={copiar} className={v.boton}>
          {copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copiado ? "Código copiado" : "Copiar HTML"}</span>
        </button>
        <a
          href={`/datos/carreras/embed/${rankingSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={s.enlace}
        >
          Abrir vista embed en pestaña nueva
        </a>
      </div>
    </dialog>
  );
}
