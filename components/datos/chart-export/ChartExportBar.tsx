"use client";

import { useState, type RefObject } from "react";
import { Code2, Download, ImageDown, Loader2 } from "lucide-react";
import { trackDatosChartDownload } from "@/lib/analytics/marketing";
import {
  buildCsvContent,
  buildExportFilename,
  downloadCsvFile,
  exportElementToPng,
  type CsvExportData,
} from "@/lib/datos/chart-export";
import { ChartEmbedDialog } from "./ChartEmbedDialog";
import styles from "./ChartExport.module.css";

export type ChartExportAction = "png" | "csv" | "embed";

export interface ChartExportProps {
  chartId: string;
  title: string;
  sourceLabel: string;
  dataset: string;
  country: string;
  canonicalPath: string;
  embedPath?: string;
  embedHeight?: number;
  csv?: CsvExportData | (() => CsvExportData | null);
  period?: string;
  updatedAt?: string;
  license?: string;
  actions?: readonly ChartExportAction[];
  variant?: "observatorio" | "shadcn";
  inline?: boolean;
  pngDisabled?: boolean;
  csvDisabled?: boolean;
  onBeforeCapture?: () => void;
  className?: string;
}

export interface ChartExportBarProps extends ChartExportProps {
  targetRef?: RefObject<HTMLElement | null>;
}

export function ChartExportBar({
  targetRef,
  chartId,
  title,
  sourceLabel,
  dataset,
  country,
  canonicalPath,
  embedPath,
  embedHeight = 420,
  csv,
  period,
  updatedAt,
  license,
  actions = ["png", "csv"],
  variant = "shadcn",
  inline = false,
  pngDisabled = false,
  csvDisabled = false,
  onBeforeCapture,
  className,
}: ChartExportBarProps) {
  const [exportingPng, setExportingPng] = useState(false);
  const [embedOpen, setEmbedOpen] = useState(false);
  const [status, setStatus] = useState<{ text: string; isError?: boolean } | null>(null);

  const showPng = actions.includes("png");
  const showCsv = actions.includes("csv") && csv !== undefined;
  const showEmbed = actions.includes("embed") && Boolean(embedPath);

  if (!showPng && !showCsv && !showEmbed) return null;

  const btnClass =
    variant === "observatorio"
      ? `${styles.btn} ${styles.btnObservatorio}`
      : `${styles.btn} ${styles.btnShadcn}`;

  const handlePng = async () => {
    const element = targetRef?.current;
    if (!element || exportingPng) return;
    setExportingPng(true);
    setStatus(null);
    try {
      const filename = buildExportFilename(chartId, period, "png");
      await exportElementToPng({
        element,
        title,
        sourceLabel,
        period,
        updatedAt,
        license,
        filename,
        onBeforeCapture,
      });
      trackDatosChartDownload({
        formato: "png",
        chart_id: chartId,
        dataset,
        country,
        page_path: canonicalPath,
      });
      setStatus({ text: "PNG descargado." });
      window.setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus({
        text: "No se pudo generar la imagen PNG. Intenta nuevamente.",
        isError: true,
      });
    } finally {
      setExportingPng(false);
    }
  };

  const handleCsv = () => {
    if (!csv) return;
    setStatus(null);
    try {
      const resolved = typeof csv === "function" ? csv() : csv;
      if (!resolved || resolved.rows.length === 0) {
        setStatus({ text: "No hay datos para exportar.", isError: true });
        return;
      }
      const filename = buildExportFilename(chartId, period, "csv");
      const content = buildCsvContent({
        title,
        sourceLabel,
        canonicalPath,
        period,
        updatedAt,
        license,
        data: resolved,
      });
      downloadCsvFile(filename, content);
      trackDatosChartDownload({
        formato: "csv",
        chart_id: chartId,
        dataset,
        country,
        page_path: canonicalPath,
      });
      setStatus({ text: "CSV descargado." });
      window.setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus({
        text: "No se pudo descargar el CSV. Intenta nuevamente.",
        isError: true,
      });
    }
  };

  const wrapperClass = [inline ? styles.barInline : styles.bar, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClass} data-chart-export-ignore="true">
      {showPng ? (
        <button
          type="button"
          className={btnClass}
          onClick={handlePng}
          disabled={pngDisabled || exportingPng}
          aria-label={`Descargar PNG: ${title}`}
        >
          {exportingPng ? (
            <Loader2 className={`${styles.btnIcon} animate-spin`} aria-hidden="true" />
          ) : (
            <ImageDown className={styles.btnIcon} aria-hidden="true" />
          )}
          Descargar PNG
        </button>
      ) : null}

      {showCsv ? (
        <button
          type="button"
          className={btnClass}
          onClick={handleCsv}
          disabled={csvDisabled}
          aria-label={`Descargar CSV: ${title}`}
        >
          <Download className={styles.btnIcon} aria-hidden="true" />
          Descargar CSV
        </button>
      ) : null}

      {showEmbed && embedPath ? (
        <button
          type="button"
          className={btnClass}
          onClick={() => setEmbedOpen(true)}
          aria-label={`Insertar gráfico: ${title}`}
        >
          <Code2 className={styles.btnIcon} aria-hidden="true" />
          Insertar
        </button>
      ) : null}

      {status ? (
        <span
          role="status"
          aria-live="polite"
          className={
            status.isError ? `${styles.status} ${styles.statusError}` : styles.status
          }
        >
          {status.text}
        </span>
      ) : null}

      {showEmbed && embedPath ? (
        <ChartEmbedDialog
          open={embedOpen}
          onClose={() => setEmbedOpen(false)}
          chartId={chartId}
          title={title}
          sourceLabel={sourceLabel}
          dataset={dataset}
          country={country}
          canonicalPath={canonicalPath}
          embedPath={embedPath}
          embedHeight={embedHeight}
          variant={variant}
        />
      ) : null}
    </div>
  );
}
