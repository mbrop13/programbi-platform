/**
 * Orquestador principal del generador de datasets sintéticos de LatAm.
 */

import { applyDirtyData, type DirtyOptions, type DirtySummaryItem } from "./datos-sucios";
import {
  DOMAIN_DEFINITIONS,
  generateCleanRows,
  type DatasetRow,
  type DateRangeCode,
  type DomainCode,
} from "./dominios";
import { COUNTRY_PROFILES, type CountryCode } from "./paises";
import { createRng, normalizeSeed } from "./prng";

export type { CountryCode, DomainCode, DateRangeCode, DatasetRow, DirtySummaryItem };
export type { DirtyIntensity, DirtyOptions } from "./datos-sucios";
export type { ColumnSchema, ColumnType, DomainDefinition } from "./dominios";
export { COUNTRY_OPTIONS, COUNTRY_PROFILES } from "./paises";
export { DOMAIN_DEFINITIONS, DOMAIN_OPTIONS } from "./dominios";

export interface DatasetConfig {
  country: CountryCode;
  domain: DomainCode;
  rows: number;
  seed: number;
  dateRange: DateRangeCode;
  dirty: DirtyOptions;
}

export interface GeneratedDataset {
  config: DatasetConfig;
  columns: string[];
  cleanColumns: string[];
  rows: DatasetRow[];
  cleanRows: DatasetRow[];
  dirtySummary: DirtySummaryItem[];
  countryNombre: string;
  moneda: string;
  domainLabel: string;
  generationMs: number;
}

export const DEFAULT_DATASET_CONFIG: DatasetConfig = {
  country: "cl",
  domain: "ventas-retail",
  rows: 500,
  seed: 2026,
  dateRange: "2025-2026",
  dirty: {
    enabled: false,
    intensity: "media",
    dirtyHeaders: false,
  },
};

export function generateDataset(config: DatasetConfig): GeneratedDataset {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const clampedRows = Math.max(100, Math.min(5000, Math.round(config.rows || 500)));
  const seed = normalizeSeed(config.seed);
  const country = COUNTRY_PROFILES[config.country];
  const domain = DOMAIN_DEFINITIONS[config.domain];

  const rngClean = createRng(seed);
  const cleanRows = generateCleanRows(config.domain, country, clampedRows, config.dateRange, rngClean);
  const cleanColumns = domain.columns.map((c) => c.key);

  const rngDirty = createRng(seed ^ 0x9e3779b9);
  const dirtyRes = applyDirtyData(cleanRows, domain, country, config.dirty, rngDirty);

  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    config: { ...config, rows: clampedRows, seed },
    columns: dirtyRes.columns,
    cleanColumns,
    rows: dirtyRes.rows,
    cleanRows,
    dirtySummary: dirtyRes.summary,
    countryNombre: country.nombre,
    moneda: country.moneda,
    domainLabel: domain.label,
    generationMs: Math.round((t1 - t0) * 10) / 10,
  };
}
