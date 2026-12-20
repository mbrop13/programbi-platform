/**
 * Exportadores de datasets a CSV (UTF-8 con BOM, CRLF) y Excel (.xlsx via exceljs diferido).
 */

import { DOMAIN_DEFINITIONS, type ColumnSchema, type DatasetRow, type DomainCode } from "./dominios";

export type CsvSeparator = "," | ";";

function escapeCsvCell(value: unknown, sep: CsvSeparator): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (
    str.includes(sep) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvString(
  columns: readonly string[],
  rows: readonly DatasetRow[],
  separator: CsvSeparator = ","
): string {
  const header = columns.map((c) => escapeCsvCell(c, separator)).join(separator);
  const lines = rows.map((row) =>
    columns.map((col) => escapeCsvCell(row[col], separator)).join(separator)
  );
  // UTF-8 con BOM + CRLF para apertura directa en Excel en español.
  return `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;
}

export function buildFilename(
  pais: string,
  dominio: DomainCode,
  filas: number,
  ext: "csv" | "xlsx",
  sufijoLimpio = false
): string {
  const extra = sufijoLimpio ? "-limpio" : "";
  return `programbi-dataset-${pais}-${dominio}-${filas}${extra}.${ext}`;
}

export function downloadCsv(
  columns: readonly string[],
  rows: readonly DatasetRow[],
  filename: string,
  separator: CsvSeparator = ","
): void {
  const content = buildCsvString(columns, rows, separator);
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, filename);
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function buildXlsxBuffer(
  columns: readonly string[],
  rows: readonly DatasetRow[],
  domainCode: DomainCode,
  preserveDirtyStrings: boolean
): Promise<ArrayBuffer> {
  const ExcelJSModule = await import("exceljs");
  const ExcelJS = ExcelJSModule.default ?? ExcelJSModule;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "ProgramBI (programbi.com)";
  workbook.created = new Date();

  const domain = DOMAIN_DEFINITIONS[domainCode];
  const schemaByKey = new Map<string, ColumnSchema>(
    domain.columns.map((c) => [c.key, c])
  );

  // Hoja 1: datos
  const ws = workbook.addWorksheet("datos", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  ws.columns = columns.map((colKey) => {
    const cleanKey = colKey.trim().toLowerCase().replace(/ /g, "_");
    const schema = schemaByKey.get(colKey) ?? schemaByKey.get(cleanKey);
    const maxLen = Math.min(
      36,
      Math.max(colKey.length + 3, (schema?.example.length ?? 12) + 4, 12)
    );
    return { header: colKey, key: colKey, width: maxLen };
  });

  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEFF0F2" },
  };

  for (const row of rows) {
    const values = columns.map((colKey) => {
      const val = row[colKey];
      if (val === null || val === undefined || val === "") return null;
      if (!preserveDirtyStrings && typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const [y, m, d] = val.split("-").map(Number);
        return new Date(Date.UTC(y!, m! - 1, d!));
      }
      return val;
    });
    const added = ws.addRow(values);
    if (!preserveDirtyStrings) {
      columns.forEach((colKey, idx) => {
        const schema = schemaByKey.get(colKey);
        if (schema?.type === "fecha" && added.getCell(idx + 1).value instanceof Date) {
          added.getCell(idx + 1).numFmt = "yyyy-mm-dd";
        }
      });
    }
  }

  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: columns.length },
  };

  // Hoja 2: diccionario
  const dict = workbook.addWorksheet("diccionario", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  dict.columns = [
    { header: "columna", key: "columna", width: 24 },
    { header: "tipo", key: "tipo", width: 14 },
    { header: "descripcion", key: "descripcion", width: 52 },
    { header: "ejemplo", key: "ejemplo", width: 26 },
  ];
  const dictHeader = dict.getRow(1);
  dictHeader.font = { bold: true };
  dictHeader.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEFF0F2" },
  };
  for (const col of domain.columns) {
    dict.addRow({
      columna: col.key,
      tipo: col.type,
      descripcion: col.description,
      ejemplo: col.example,
    });
  }

  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

export async function downloadXlsx(
  columns: readonly string[],
  rows: readonly DatasetRow[],
  domainCode: DomainCode,
  filename: string,
  preserveDirtyStrings: boolean
): Promise<void> {
  const buf = await buildXlsxBuffer(columns, rows, domainCode, preserveDirtyStrings);
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerBlobDownload(blob, filename);
}
