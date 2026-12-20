/**
 * Inyector reproducible de «datos sucios» para practicar limpieza en Power Query.
 * Devuelve las filas afectadas y un resumen exacto por tipo de problema y columna.
 */

import type { DatasetRow, DatasetValue, DomainDefinition } from "./dominios";
import type { CountryProfile } from "./paises";
import type { SeededRng } from "./prng";

export type DirtyIntensity = "leve" | "media" | "alta";

export interface DirtyOptions {
  enabled: boolean;
  intensity: DirtyIntensity;
  dirtyHeaders: boolean;
}

export interface DirtySummaryItem {
  tipo: string;
  columna: string;
  filasAfectadas: number;
}

export interface DirtyResult {
  rows: DatasetRow[];
  columns: string[];
  summary: DirtySummaryItem[];
}

const INTENSITY_RATES: Record<DirtyIntensity, { dup: number; nullRate: number; date: number; space: number; casing: number; numText: number; variant: number }> = {
  leve: { dup: 0.02, nullRate: 0.02, date: 0.08, space: 0.06, casing: 0.06, numText: 0.05, variant: 0.06 },
  media: { dup: 0.05, nullRate: 0.05, date: 0.18, space: 0.12, casing: 0.12, numText: 0.12, variant: 0.14 },
  alta: { dup: 0.09, nullRate: 0.09, date: 0.30, space: 0.20, casing: 0.20, numText: 0.22, variant: 0.25 },
};

function formatDirtyDate(iso: string, country: CountryProfile, style: number): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  const monthIdx = Math.max(0, Math.min(11, Number(m) - 1));
  if (style === 0) return `${d}/${m}/${y}`;
  if (style === 1) return `${Number(d)}-${country.mesesCorto[monthIdx]}-${y}`;
  return ` ${y}/${m}/${d}`;
}

function formatDirtyNumber(value: number, country: CountryProfile, withSymbol: boolean): string {
  const formatted = new Intl.NumberFormat(country.locale, {
    minimumFractionDigits: country.decimals,
    maximumFractionDigits: country.decimals,
  }).format(value);
  return withSymbol ? `${country.simbolo} ${formatted}` : formatted;
}

export function applyDirtyData(
  cleanRows: DatasetRow[],
  domain: DomainDefinition,
  country: CountryProfile,
  options: DirtyOptions,
  rng: SeededRng
): DirtyResult {
  const baseColumns = domain.columns.map((c) => c.key);
  if (!options.enabled) {
    return {
      rows: cleanRows,
      columns: baseColumns,
      summary: [],
    };
  }

  const rates = INTENSITY_RATES[options.intensity];
  const rows: DatasetRow[] = cleanRows.map((r) => ({ ...r }));
  const summaryMap = new Map<string, number>();

  const bump = (tipo: string, columna: string) => {
    const key = `${tipo}||${columna}`;
    summaryMap.set(key, (summaryMap.get(key) ?? 0) + 1);
  };

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;

    // 1. Valores nulos / vacíos
    for (const col of domain.dirtyConfig.nullableCols) {
      if (row[col] !== null && row[col] !== "" && rng.chance(rates.nullRate)) {
        row[col] = rng.chance(0.5) ? null : "";
        bump("Nulos o vacíos", col);
      }
    }

    // 2. Fechas en formatos mixtos (texto)
    for (const col of domain.dirtyConfig.dateCols) {
      const val = row[col];
      if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val) && rng.chance(rates.date)) {
        row[col] = formatDirtyDate(val, country, rng.int(0, 2));
        bump("Fechas en formato mixto", col);
      }
    }

    // 3. Espacios extra al inicio, final o dobles
    for (const col of domain.dirtyConfig.textCols) {
      const val = row[col];
      if (typeof val === "string" && val.length > 0 && rng.chance(rates.space)) {
        const mode = rng.int(0, 2);
        if (mode === 0) row[col] = `  ${val}`;
        else if (mode === 1) row[col] = `${val}  `;
        else row[col] = val.replace(" ", "  ");
        bump("Espacios extra", col);
      }
    }

    // 4. Mayúsculas/minúsculas inconsistentes
    for (const col of domain.dirtyConfig.textCols) {
      const val = row[col];
      if (typeof val === "string" && val.length > 0 && rng.chance(rates.casing)) {
        row[col] = rng.chance(0.5) ? val.toUpperCase() : val.toLowerCase();
        bump("Mayúsculas inconsistentes", col);
      }
    }

    // 5. Números guardados como texto con moneda o separador local
    for (const col of domain.dirtyConfig.numericCols) {
      const val = row[col];
      if (typeof val === "number" && rng.chance(rates.numText)) {
        row[col] = formatDirtyNumber(val, country, rng.chance(0.75));
        bump("Números como texto", col);
      }
    }

    // 6. Variantes de categoría
    const catCol = domain.dirtyConfig.categoryCol;
    const catVal = row[catCol];
    if (typeof catVal === "string") {
      const variants = domain.dirtyConfig.categoryVariants[catVal];
      if (variants && variants.length > 0 && rng.chance(rates.variant)) {
        row[catCol] = rng.pick(variants);
        bump("Categorías con variantes", catCol);
      }
    }
  }

  // 7. Filas duplicadas exactas
  const dupCount = Math.max(1, Math.round(cleanRows.length * rates.dup));
  for (let d = 0; d < dupCount; d++) {
    const srcIdx = rng.int(0, cleanRows.length - 1);
    const clone = { ...rows[srcIdx]! };
    const insertIdx = rng.int(0, rows.length);
    rows.splice(insertIdx, 0, clone);
    bump("Filas duplicadas exactas", "fila completa");
  }

  // 8. Encabezados inconsistentes (opcional)
  let outColumns = baseColumns;
  let outRows = rows;
  if (options.dirtyHeaders && baseColumns.length >= 2) {
    const renamed: Record<string, string> = {};
    outColumns = baseColumns.map((col, idx) => {
      if (idx === 1) {
        const next = ` ${col.toUpperCase()} `;
        renamed[col] = next;
        bump("Encabezado inconsistente", next.trim());
        return next;
      }
      if (idx === 2) {
        const next = `${col.replace(/_/g, " ")}  `;
        renamed[col] = next;
        bump("Encabezado inconsistente", next.trim());
        return next;
      }
      renamed[col] = col;
      return col;
    });
    outRows = rows.map((r) => {
      const next: Record<string, DatasetValue> = {};
      for (const orig of baseColumns) {
        next[renamed[orig]!] = r[orig] ?? null;
      }
      return next;
    });
  }

  const summary: DirtySummaryItem[] = Array.from(summaryMap.entries())
    .map(([k, filasAfectadas]) => {
      const [tipo, columna] = k.split("||");
      return { tipo: tipo!, columna: columna!, filasAfectadas };
    })
    .sort((a, b) => b.filasAfectadas - a.filasAfectadas);

  return { rows: outRows, columns: outColumns, summary };
}
