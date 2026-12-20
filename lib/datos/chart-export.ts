const SITE_ORIGIN = "https://www.programbi.com";

export type CsvCellValue = string | number | null | undefined;

export interface CsvExportData {
  columns: readonly string[];
  rows: readonly (readonly CsvCellValue[])[];
  separator?: ";" | ",";
  decimalComma?: boolean;
}

export function slugifyFilenamePart(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildExportFilename(
  chartId: string,
  period?: string,
  ext: "png" | "csv" = "png"
): string {
  const idPart = slugifyFilenamePart(chartId) || "grafico";
  const periodPart = period ? slugifyFilenamePart(period) : "";
  return `programbi-${idPart}${periodPart ? `-${periodPart}` : ""}.${ext}`;
}

function formatCsvCell(
  value: CsvCellValue,
  separator: ";" | ",",
  decimalComma: boolean
): string {
  if (value === null || value === undefined) return "";
  let text: string;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    text = decimalComma ? String(value).replace(".", ",") : String(value);
  } else {
    text = value;
  }
  const needsQuotes =
    text.includes(separator) ||
    text.includes('"') ||
    text.includes("\r") ||
    text.includes("\n");
  if (!needsQuotes) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildCsvContent(opts: {
  title: string;
  sourceLabel: string;
  canonicalPath: string;
  period?: string;
  updatedAt?: string;
  license?: string;
  data: CsvExportData;
}): string {
  const separator = opts.data.separator ?? ";";
  const decimalComma = opts.data.decimalComma ?? separator === ";";
  const canonicalUrl = `${SITE_ORIGIN}${opts.canonicalPath.startsWith("/") ? opts.canonicalPath : `/${opts.canonicalPath}`}`;

  const comments: string[] = [
    `# ${opts.title}${opts.period ? ` (${opts.period})` : ""}`,
    `# Fuente: ${opts.sourceLabel} · ${canonicalUrl}`,
  ];
  if (opts.updatedAt) {
    comments.push(`# Actualizado: ${opts.updatedAt}`);
  }
  comments.push(
    `# Datos transformados por ProgramBI${opts.license ? ` · Licencia ${opts.license}` : ""}`
  );

  const headerLine = opts.data.columns
    .map((col) => formatCsvCell(col, separator, false))
    .join(separator);

  const dataLines = opts.data.rows.map((row) =>
    row.map((cell) => formatCsvCell(cell, separator, decimalComma)).join(separator)
  );

  return `\uFEFF${[...comments, headerLine, ...dataLines].join("\r\n")}`;
}

export function downloadCsvFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function shouldExcludeNodeFromPng(node: Node): boolean {
  if (!(node instanceof Element)) return false;
  if (node.getAttribute("data-chart-export-ignore") === "true") return true;
  if (node.getAttribute("data-chart-tooltip") === "true") return true;
  if (node.getAttribute("role") === "tooltip") return true;
  const cls = typeof node.className === "string" ? node.className : "";
  if (
    cls.includes("recharts-tooltip-wrapper") ||
    cls.includes("recharts-tooltip-cursor")
  ) {
    return true;
  }
  return false;
}

function triggerPngDownload(blob: Blob | null, dataUrl: string | null, filename: string): void {
  const supportsDownload =
    typeof HTMLAnchorElement !== "undefined" &&
    "download" in HTMLAnchorElement.prototype;

  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    if (supportsDownload) {
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      return;
    }
    window.open(objectUrl, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    return;
  }

  if (dataUrl) {
    if (supportsDownload) {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    window.open(dataUrl, "_blank", "noopener,noreferrer");
  }
}

export async function exportElementToPng(opts: {
  element: HTMLElement;
  title: string;
  sourceLabel: string;
  period?: string;
  updatedAt?: string;
  license?: string;
  filename: string;
  onBeforeCapture?: () => void;
}): Promise<void> {
  opts.onBeforeCapture?.();
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

  const { toCanvas } = await import("html-to-image");
  const scale = Math.max(2, Math.min(window.devicePixelRatio || 2, 3));

  const chartCanvas = await toCanvas(opts.element, {
    pixelRatio: scale,
    backgroundColor: "#ffffff",
    cacheBust: false,
    filter: (node) => !shouldExcludeNodeFromPng(node),
  });

  const pad = Math.round(20 * scale);
  const contentWidth = Math.max(chartCanvas.width, Math.round(420 * scale));
  const canvasWidth = contentWidth + pad * 2;
  const maxTextWidth = canvasWidth - pad * 2;

  const fontStack = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const titleFontSize = Math.round(13 * scale);
  const metaFontSize = Math.round(11.5 * scale);
  const titleLineHeight = Math.round(18 * scale);
  const metaLineHeight = Math.round(16 * scale);

  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d");
  if (!mctx) throw new Error("No se pudo inicializar el lienzo de imagen.");

  const titleText = opts.period ? `${opts.title} · ${opts.period}` : opts.title;
  const metaParts = [`Fuente: ${opts.sourceLabel}`, "programbi.com"];
  if (opts.license) metaParts.push(opts.license);
  if (opts.updatedAt) metaParts.push(opts.updatedAt);
  const metaText = metaParts.join(" · ");

  mctx.font = `700 ${titleFontSize}px ${fontStack}`;
  const titleLines = wrapCanvasText(mctx, titleText, maxTextWidth);
  mctx.font = `400 ${metaFontSize}px ${fontStack}`;
  const metaLines = wrapCanvasText(mctx, metaText, maxTextWidth);

  const dividerGap = Math.round(14 * scale);
  const footerTopPad = Math.round(12 * scale);
  const textGap = Math.round(4 * scale);
  const footerHeight =
    footerTopPad +
    titleLines.length * titleLineHeight +
    (metaLines.length > 0 ? textGap + metaLines.length * metaLineHeight : 0) +
    pad;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = canvasWidth;
  outCanvas.height = pad + chartCanvas.height + dividerGap + footerHeight;

  const ctx = outCanvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo generar la imagen PNG.");

  // Solid white background so the PNG is readable in any document
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

  // Center chart horizontally if container was narrower than minimum width
  const chartX = Math.round((outCanvas.width - chartCanvas.width) / 2);
  ctx.drawImage(chartCanvas, chartX, pad);

  // Crisp divider line between chart and attribution band
  const dividerY = pad + chartCanvas.height + dividerGap;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = Math.max(1, Math.round(scale * 0.75));
  ctx.beginPath();
  ctx.moveTo(pad, dividerY);
  ctx.lineTo(outCanvas.width - pad, dividerY);
  ctx.stroke();

  let cursorY = dividerY + footerTopPad;
  ctx.textBaseline = "top";

  ctx.fillStyle = "#0f172a";
  ctx.font = `700 ${titleFontSize}px ${fontStack}`;
  for (const line of titleLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += titleLineHeight;
  }

  cursorY += textGap;
  ctx.fillStyle = "#475569";
  ctx.font = `400 ${metaFontSize}px ${fontStack}`;
  for (const line of metaLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += metaLineHeight;
  }

  const blob = await new Promise<Blob | null>((resolve) => {
    outCanvas.toBlob((result) => resolve(result), "image/png");
  });

  if (blob) {
    triggerPngDownload(blob, null, opts.filename);
    return;
  }

  const dataUrl = outCanvas.toDataURL("image/png");
  triggerPngDownload(null, dataUrl, opts.filename);
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildEmbedSnippet(opts: {
  embedPath: string;
  canonicalPath: string;
  title: string;
  sourceLabel: string;
  height?: number;
}): string {
  const height = opts.height ?? 420;
  const embedSrc = `${SITE_ORIGIN}${opts.embedPath.startsWith("/") ? opts.embedPath : `/${opts.embedPath}`}`;
  const canonicalUrl = `${SITE_ORIGIN}${opts.canonicalPath.startsWith("/") ? opts.canonicalPath : `/${opts.canonicalPath}`}`;
  const safeTitle = escapeHtmlAttr(`${opts.title} — ProgramBI`);
  const safeSource = escapeHtmlText(opts.sourceLabel);

  return [
    `<iframe src="${embedSrc}" title="${safeTitle}" width="100%" height="${height}" loading="lazy" style="border:0"></iframe>`,
    `<p style="font:13px/1.4 sans-serif;margin:6px 0 0"><a href="${canonicalUrl}" target="_blank" rel="noopener">Ver datos completos en ProgramBI</a> · Fuente: ${safeSource}</p>`,
  ].join("\n");
}
