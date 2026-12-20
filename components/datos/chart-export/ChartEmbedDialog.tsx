"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import {
  trackDatosEmbedCopy,
  trackDatosEmbedOpen,
} from "@/lib/analytics/marketing";
import { buildEmbedSnippet } from "@/lib/datos/chart-export";
import styles from "./ChartExport.module.css";

export interface ChartEmbedDialogProps {
  open: boolean;
  onClose: () => void;
  chartId: string;
  title: string;
  sourceLabel: string;
  dataset: string;
  country: string;
  canonicalPath: string;
  embedPath: string;
  embedHeight?: number;
  variant?: "observatorio" | "shadcn";
}

export function ChartEmbedDialog({
  open,
  onClose,
  chartId,
  title,
  sourceLabel,
  dataset,
  country,
  canonicalPath,
  embedPath,
  embedHeight = 420,
  variant = "shadcn",
}: ChartEmbedDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const textareaId = useId();
  const [estado, setEstado] = useState<"listo" | "copiado" | "error">("listo");

  const snippet = buildEmbedSnippet({
    embedPath,
    canonicalPath,
    title,
    sourceLabel,
    height: embedHeight,
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        trackDatosEmbedOpen({
          chart_id: chartId,
          dataset,
          country,
          page_path: canonicalPath,
        });
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, chartId, dataset, country, canonicalPath]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setEstado("copiado");
      trackDatosEmbedCopy({
        seccion: dataset,
        recurso: chartId,
        chart_id: chartId,
        dataset,
        country,
        page_path: canonicalPath,
      });
    } catch {
      setEstado("error");
    }
  };

  const btnClass =
    variant === "observatorio"
      ? `${styles.btn} ${styles.btnObservatorio}`
      : `${styles.btn} ${styles.btnShadcn}`;

  const previewHeight = Math.min(embedHeight, 360);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialogo}
      aria-labelledby={titleId}
      aria-describedby={descId}
      data-chart-export-ignore="true"
      onClose={() => {
        setEstado("listo");
        onClose();
      }}
    >
      <div className={styles.encabezado}>
        <h2 id={titleId}>Insertar en tu sitio</h2>
        <button
          type="button"
          className={styles.cerrar}
          aria-label="Cerrar"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <p id={descId} className={styles.descripcion}>
        <strong>{title}</strong> · Fuente: {sourceLabel}. Copia este código HTML para insertar el gráfico actualizado con enlace a ProgramBI.
      </p>

      {open ? (
        <div className={styles.previewBox}>
          <iframe
            src={embedPath}
            title={`Vista previa: ${title}`}
            className={styles.previewFrame}
            style={{ height: previewHeight }}
            loading="lazy"
          />
        </div>
      ) : null}

      <label htmlFor={textareaId} className={styles.labelCodigo}>
        Código HTML para insertar
      </label>
      <textarea
        id={textareaId}
        readOnly
        value={snippet}
        rows={5}
        onFocus={(e) => e.currentTarget.select()}
        className={styles.codigo}
      />

      <div className={styles.acciones}>
        <div className={styles.accionesIzq}>
          <button type="button" className={btnClass} onClick={handleCopy}>
            {estado === "copiado" ? (
              <Check className={styles.btnIcon} aria-hidden="true" />
            ) : (
              <Copy className={styles.btnIcon} aria-hidden="true" />
            )}
            {estado === "copiado" ? "Copiado" : "Copiar código"}
          </button>
          <span
            aria-live="polite"
            className={estado === "error" ? `${styles.status} ${styles.statusError}` : styles.status}
          >
            {estado === "copiado" && "Código copiado."}
            {estado === "error" && "Selecciona el código y cópialo manualmente."}
          </span>
        </div>

        <a
          href={embedPath}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.enlaceVista}
        >
          Abrir vista embed en pestaña nueva
        </a>
      </div>
    </dialog>
  );
}
