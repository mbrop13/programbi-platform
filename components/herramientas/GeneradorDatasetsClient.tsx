"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import type { SortingState } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  COUNTRY_OPTIONS,
  COUNTRY_PROFILES,
  DEFAULT_DATASET_CONFIG,
  DOMAIN_DEFINITIONS,
  DOMAIN_OPTIONS,
  generateDataset,
  type CountryCode,
  type DatasetConfig,
  type DatasetRow,
  type DateRangeCode,
  type DirtyIntensity,
  type DomainCode,
} from "@/lib/herramientas/generador-datasets";
import {
  buildFilename,
  downloadCsv,
  downloadXlsx,
  type CsvSeparator,
} from "@/lib/herramientas/generador-datasets/exportar";
import { RECURSO_GENERADOR_DATASETS } from "@/lib/leads-magnet";
import { CtaContextualHerramienta } from "./CtaContextualHerramienta";
import { LeadMagnetInline } from "./LeadMagnetInline";

const PAGE_PATH = "/herramientas/generador-datasets";
const HERRAMIENTA_ID = "generador-datasets";

function formatPreviewValue(
  value: unknown,
  colType: string | undefined,
  locale: string,
  decimals: 0 | 2,
  simbolo: string
) {
  if (value === null || value === undefined || value === "") {
    return <span className="font-mono text-[11px] text-faint">null</span>;
  }
  if (typeof value === "number") {
    if (colType === "moneda") {
      return `${simbolo} ${new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value)}`;
    }
    if (colType === "porcentaje") return `${value}%`;
    return new Intl.NumberFormat(locale).format(value);
  }
  return String(value);
}

export function GeneradorDatasetsClient() {
  const [config, setConfig] = useState<DatasetConfig>(DEFAULT_DATASET_CONFIG);
  const [dataset, setDataset] = useState(() => generateDataset(DEFAULT_DATASET_CONFIG));
  const [csvSep, setCsvSep] = useState<CsvSeparator>(",");
  const [searchTerm, setSearchTerm] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const initializedRef = useRef(false);

  useEffect(() => {
    trackEvent("herramienta_view", {
      herramienta: HERRAMIENTA_ID,
      page_path: PAGE_PATH,
    });
  }, []);

  const updateConfig = (next: DatasetConfig) => {
    setConfig(next);
    startTransition(() => {
      const generated = generateDataset(next);
      setDataset(generated);
      if (initializedRef.current) {
        trackEvent("herramienta_generar", {
          pais: generated.config.country,
          dominio: generated.config.domain,
          filas: generated.config.rows,
          datos_sucios: generated.config.dirty.enabled,
        });
      } else {
        initializedRef.current = true;
      }
    });
  };

  const domainDef = DOMAIN_DEFINITIONS[dataset.config.domain];
  const countryDef = COUNTRY_PROFILES[dataset.config.country];

  const schemaMap = useMemo(
    () => new Map(domainDef.columns.map((c) => [c.key, c])),
    [domainDef]
  );

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return dataset.rows;
    return dataset.rows.filter((row) =>
      dataset.columns.some((col) => {
        const v = row[col];
        return v !== null && v !== undefined && String(v).toLowerCase().includes(q);
      })
    );
  }, [dataset.rows, dataset.columns, searchTerm]);

  const tableColumns = useMemo<LegacyColumnDef<DatasetRow>[]>(
    () =>
      dataset.columns.map((colKey) => {
        const cleanKey = colKey.trim().toLowerCase().replace(/ /g, "_");
        const schema = schemaMap.get(colKey) ?? schemaMap.get(cleanKey);
        const isNumeric =
          schema?.type === "numero" ||
          schema?.type === "moneda" ||
          schema?.type === "porcentaje";
        return {
          id: colKey,
          accessorFn: (row: DatasetRow) => row[colKey],
          header: () => (
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[11px] font-semibold text-ink normal-case">
                {colKey}
              </span>
              <span className="text-[10px] font-normal text-faint normal-case">
                {schema?.type ?? "texto"}
              </span>
            </div>
          ),
          cell: (info) => (
            <span
              className={
                isNumeric
                  ? "block text-right font-mono text-xs tabular-nums text-ink"
                  : "block whitespace-nowrap text-xs text-ink"
              }
            >
              {formatPreviewValue(
                info.getValue(),
                schema?.type,
                countryDef.locale,
                countryDef.decimals,
                countryDef.simbolo
              )}
            </span>
          ),
        };
      }),
    [dataset.columns, schemaMap, countryDef]
  );

  const table = useLegacyTable({
    data: filteredRows,
    columns: tableColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageIndex: 0, pageSize: 25 },
    },
  });

  const handleDownloadCsv = (cleanVersion = false) => {
    const cols = cleanVersion ? dataset.cleanColumns : dataset.columns;
    const rows = cleanVersion ? dataset.cleanRows : dataset.rows;
    const filename = buildFilename(
      dataset.config.country,
      dataset.config.domain,
      dataset.config.rows,
      "csv",
      cleanVersion
    );
    downloadCsv(cols, rows, filename, csvSep);
    trackEvent("herramienta_descargar", {
      formato: "csv",
      pais: dataset.config.country,
      dominio: dataset.config.domain,
      filas: dataset.config.rows,
      datos_sucios: cleanVersion ? false : dataset.config.dirty.enabled,
    });
  };

  const handleDownloadXlsx = async (cleanVersion = false) => {
    const tag = cleanVersion ? "xlsx-clean" : "xlsx";
    setDownloading(tag);
    try {
      const cols = cleanVersion ? dataset.cleanColumns : dataset.columns;
      const rows = cleanVersion ? dataset.cleanRows : dataset.rows;
      const filename = buildFilename(
        dataset.config.country,
        dataset.config.domain,
        dataset.config.rows,
        "xlsx",
        cleanVersion
      );
      await downloadXlsx(
        cols,
        rows,
        dataset.config.domain,
        filename,
        cleanVersion ? false : dataset.config.dirty.enabled
      );
      trackEvent("herramienta_descargar", {
        formato: "xlsx",
        pais: dataset.config.country,
        dominio: dataset.config.domain,
        filas: dataset.config.rows,
        datos_sucios: cleanVersion ? false : dataset.config.dirty.enabled,
      });
    } finally {
      setDownloading(null);
    }
  };

  const cursosCta = useMemo(() => {
    const base = [
      { slug: "power-bi", href: "/cursos/power-bi", label: "Power BI: temario y precios", destacado: domainDef.cursoAfinSlug === "power-bi" },
      { slug: "excel", href: "/cursos/excel", label: "Excel: temario y precios", destacado: domainDef.cursoAfinSlug === "excel" },
      { slug: "sql-server", href: "/cursos/sql-server", label: "SQL Server: temario y precios", destacado: domainDef.cursoAfinSlug === "sql-server" },
    ];
    return base.sort((a, b) => Number(Boolean(b.destacado)) - Number(Boolean(a.destacado)));
  }, [domainDef.cursoAfinSlug]);

  return (
    <div className="space-y-8">
      {/* Panel de control + vista previa */}
      <div className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
        {/* Configuración */}
        <aside
          aria-label="Configuración del dataset"
          className="h-fit rounded-xl border border-line bg-paper p-5"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ds-pais" className="text-xs font-semibold text-ink">
                País
              </Label>
              <Select
                value={config.country}
                onValueChange={(v) => updateConfig({ ...config, country: v as CountryCode })}
              >
                <SelectTrigger id="ds-pais" className="h-9 w-full rounded-lg border-line-strong bg-canvas text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRY_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ds-dominio" className="text-xs font-semibold text-ink">
                Dominio
              </Label>
              <Select
                value={config.domain}
                onValueChange={(v) => updateConfig({ ...config, domain: v as DomainCode })}
              >
                <SelectTrigger id="ds-dominio" className="h-9 w-full rounded-lg border-line-strong bg-canvas text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOMAIN_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] leading-snug text-faint">{domainDef.descripcion}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="ds-filas" className="text-xs font-semibold text-ink">
                  Filas
                </Label>
                <Input
                  id="ds-filas"
                  type="number"
                  min={100}
                  max={5000}
                  step={100}
                  value={config.rows}
                  onChange={(e) => {
                    const num = Math.max(100, Math.min(5000, Number(e.target.value) || 100));
                    updateConfig({ ...config, rows: num });
                  }}
                  className="h-7 w-20 rounded-md border-line-strong bg-canvas px-2 text-right font-mono text-xs tabular-nums"
                />
              </div>
              <Slider
                value={[config.rows]}
                min={100}
                max={5000}
                step={100}
                aria-label="Cantidad de filas"
                onValueChange={(vals) => {
                  const nextRows = vals[0] ?? 500;
                  updateConfig({ ...config, rows: nextRows });
                }}
              />
              <div className="flex justify-between text-[10px] text-faint tabular-nums">
                <span>100</span>
                <span>5.000</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ds-fechas" className="text-xs font-semibold text-ink">
                Rango de fechas
              </Label>
              <Select
                value={config.dateRange}
                onValueChange={(v) => updateConfig({ ...config, dateRange: v as DateRangeCode })}
              >
                <SelectTrigger id="ds-fechas" className="h-9 w-full rounded-lg border-line-strong bg-canvas text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025-2026">2025 – 2026</SelectItem>
                  <SelectItem value="2026">Solo 2026</SelectItem>
                  <SelectItem value="2025">Solo 2025</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ds-seed" className="text-xs font-semibold text-ink">
                Semilla (reproducible)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="ds-seed"
                  type="number"
                  value={config.seed}
                  onChange={(e) => updateConfig({ ...config, seed: Number(e.target.value) || 1 })}
                  className="h-9 flex-1 rounded-lg border-line-strong bg-canvas font-mono text-xs tabular-nums"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateConfig({ ...config, seed: config.seed + 1 })}
                  className="h-9 shrink-0 rounded-lg border-line-strong px-2.5 text-xs"
                >
                  <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Otra
                </Button>
              </div>
            </div>

            {/* Modo datos sucios */}
            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-start justify-between gap-3">
                <Label
                  htmlFor="ds-dirty"
                  className="cursor-pointer text-xs font-semibold leading-snug text-ink"
                >
                  Modo datos sucios para practicar Power Query
                </Label>
                <Switch
                  id="ds-dirty"
                  checked={config.dirty.enabled}
                  onCheckedChange={(checked) =>
                    updateConfig({
                      ...config,
                      dirty: { ...config.dirty, enabled: checked },
                    })
                  }
                />
              </div>

              {config.dirty.enabled ? (
                <div className="space-y-3 rounded-lg border border-line bg-canvas p-3">
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-mute">
                      Intensidad
                    </span>
                    <ToggleGroup
                      type="single"
                      aria-label="Intensidad de datos sucios"
                      value={config.dirty.intensity}
                      onValueChange={(v) => {
                        if (v === "leve" || v === "media" || v === "alta") {
                          updateConfig({
                            ...config,
                            dirty: { ...config.dirty, intensity: v as DirtyIntensity },
                          });
                        }
                      }}
                    >
                      <ToggleGroupItem value="leve" className="h-7 px-2.5 text-xs">
                        Leve
                      </ToggleGroupItem>
                      <ToggleGroupItem value="media" className="h-7 px-2.5 text-xs">
                        Media
                      </ToggleGroupItem>
                      <ToggleGroupItem value="alta" className="h-7 px-2.5 text-xs">
                        Alta
                      </ToggleGroupItem>
                    </ToggleGroup>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="ds-dirty-headers"
                      className="cursor-pointer text-[11px] text-mute"
                    >
                      Encabezados inconsistentes
                    </Label>
                    <Switch
                      id="ds-dirty-headers"
                      checked={config.dirty.dirtyHeaders}
                      onCheckedChange={(checked) =>
                        updateConfig({
                          ...config,
                          dirty: { ...config.dirty, dirtyHeaders: checked },
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Descargas */}
            <div className="space-y-2.5 border-t border-line pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-faint">Separador CSV</span>
                <Select value={csvSep} onValueChange={(v) => setCsvSep(v as CsvSeparator)}>
                  <SelectTrigger
                    size="sm"
                    aria-label="Separador de columnas CSV"
                    className="h-7 w-[140px] rounded-md border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=",">Coma (,)</SelectItem>
                    <SelectItem value=";">Punto y coma (;)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="button"
                onClick={() => handleDownloadCsv(false)}
                className="h-10 w-full rounded-lg text-sm font-semibold"
              >
                <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                Descargar CSV
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={downloading !== null}
                onClick={() => void handleDownloadXlsx(false)}
                className="h-10 w-full rounded-lg border-line-strong text-sm font-semibold"
              >
                {downloading === "xlsx" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileSpreadsheet className="mr-2 h-4 w-4" aria-hidden="true" />
                )}
                Descargar Excel (.xlsx)
              </Button>

              {config.dirty.enabled ? (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDownloadCsv(true)}
                    className="flex-1 cursor-pointer rounded-md border border-line bg-canvas px-2 py-1.5 text-[11px] font-medium text-mute hover:text-ink"
                  >
                    CSV limpio
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownloadXlsx(true)}
                    className="flex-1 cursor-pointer rounded-md border border-line bg-canvas px-2 py-1.5 text-[11px] font-medium text-mute hover:text-ink"
                  >
                    XLSX limpio
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        {/* Vista previa */}
        <div className="min-w-0 space-y-4">
          {/* Resumen superior */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mute">
              <span>
                <strong className="font-semibold text-ink">{dataset.countryNombre}</strong> ·{" "}
                {dataset.domainLabel}
              </span>
              <span className="tabular-nums">
                <strong className="font-semibold text-ink">
                  {dataset.rows.length.toLocaleString("es-CL")}
                </strong>{" "}
                filas
              </span>
              <span className="tabular-nums">
                <strong className="font-semibold text-ink">{dataset.columns.length}</strong>{" "}
                columnas
              </span>
              <span className="tabular-nums text-faint">
                Semilla {dataset.config.seed} · {dataset.generationMs} ms
              </span>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-faint"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar en la vista previa..."
                aria-label="Buscar en la vista previa del dataset"
                className="h-8 rounded-lg border-line-strong bg-canvas pl-8 text-xs"
              />
            </div>
          </div>

          {/* Resumen de datos sucios */}
          {config.dirty.enabled && dataset.dirtySummary.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-950">
                Problemas inyectados (intensidad {config.dirty.intensity})
              </h3>
              <div className="mt-2.5 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-amber-200/80 text-amber-900">
                      <th className="py-1.5 pr-4 font-semibold">Problema</th>
                      <th className="py-1.5 pr-4 font-semibold">Columna</th>
                      <th className="py-1.5 text-right font-semibold">Filas afectadas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-200/50">
                    {dataset.dirtySummary.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-1.5 pr-4 text-amber-950">{item.tipo}</td>
                        <td className="py-1.5 pr-4 font-mono text-amber-900">{item.columna}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-amber-950">
                          {item.filasAfectadas}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* Tabla paginada con @tanstack/react-table */}
          <div className="overflow-hidden rounded-xl border border-line bg-paper">
            {isPending ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-7 w-full rounded" />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="border-b border-line bg-wash">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          const sorted = header.column.getIsSorted();
                          return (
                            <th
                              key={header.id}
                              className="whitespace-nowrap px-3 py-2.5 align-top"
                            >
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className="inline-flex cursor-pointer items-center gap-1 text-left"
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                                {sorted === "asc" ? (
                                  <ArrowUp className="h-3 w-3 text-ink" aria-hidden="true" />
                                ) : sorted === "desc" ? (
                                  <ArrowDown className="h-3 w-3 text-ink" aria-hidden="true" />
                                ) : (
                                  <ArrowUpDown className="h-3 w-3 text-faint" aria-hidden="true" />
                                )}
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-line">
                    {table.getRowModel().rows.map((row) => (
                      <tr key={row.id} className="hover:bg-canvas">
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="px-3 py-2">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Paginación */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas px-4 py-2.5 text-xs text-mute">
              <span className="tabular-nums">
                Página {table.getState().pagination.pageIndex + 1} de{" "}
                {Math.max(1, table.getPageCount())} ({filteredRows.length.toLocaleString("es-CL")}{" "}
                filas)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!table.getCanPreviousPage()}
                  onClick={() => table.previousPage()}
                  className="h-7 rounded-md border-line-strong px-2 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Anterior
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!table.getCanNextPage()}
                  onClick={() => table.nextPage()}
                  className="h-7 rounded-md border-line-strong px-2 text-xs"
                >
                  Siguiente
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          <p className="text-xs text-faint">
            Datos sintéticos generados al azar para practicar. No corresponden a personas ni
            empresas reales.
          </p>
        </div>
      </div>

      {/* Diccionario de datos */}
      <section aria-labelledby="titulo-diccionario" className="space-y-3">
        <h2 id="titulo-diccionario" className="text-xl font-bold tracking-tight text-ink">
          Diccionario de datos: {domainDef.label}
        </h2>
        <div className="overflow-x-auto rounded-xl border border-line bg-paper">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-wash text-[11px] font-semibold uppercase tracking-wider text-faint">
                <th className="px-4 py-2.5">Columna</th>
                <th className="px-4 py-2.5">Tipo</th>
                <th className="px-4 py-2.5">Descripción</th>
                <th className="px-4 py-2.5">Ejemplo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {domainDef.columns.map((col) => (
                <tr key={col.key}>
                  <td className="px-4 py-2 font-mono text-xs font-semibold text-ink">{col.key}</td>
                  <td className="px-4 py-2 text-xs text-faint">{col.type}</td>
                  <td className="px-4 py-2 text-xs text-mute">{col.description}</td>
                  <td className="px-4 py-2 font-mono text-xs text-mute">{col.example || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <LeadMagnetInline
        recurso={RECURSO_GENERADOR_DATASETS}
        pagePath={PAGE_PATH}
        titulo="Recibe un pack de ejercicios con estos datasets"
        descripcion="Te enviamos casos guiados de limpieza en Power Query, tablas dinámicas en Excel y consultas SQL para practicar."
        botonLabel="Recibir ejercicios"
        pais={dataset.config.country}
      />

      <CtaContextualHerramienta
        herramienta={HERRAMIENTA_ID}
        pagePath={PAGE_PATH}
        titulo="¿Quieres aprender a limpiar y analizar estos datos?"
        descripcion={`Revisa el temario y precios de nuestros cursos en vivo. Para ${domainDef.label} te recomendamos partir por ${domainDef.cursoAfinLabel}.`}
        cursos={cursosCta}
        cursoWhatsapp={domainDef.cursoAfinLabel.replace(/^Curso de /, "")}
      />
    </div>
  );
}
