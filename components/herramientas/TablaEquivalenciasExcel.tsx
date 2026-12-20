"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  EXCEL_FUNCTIONS_MAP,
  EXCEL_FUNCTION_CATEGORIES,
  type ExcelFunctionCategory,
} from "@/lib/herramientas/excel-traductor";

function normalize(val: string): string {
  return val
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function TablaEquivalenciasExcel() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Todas" | ExcelFunctionCategory>("Todas");

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return EXCEL_FUNCTIONS_MAP.filter((fn) => {
      if (category !== "Todas" && fn.category !== category) return false;
      if (!q) return true;
      return (
        normalize(fn.es).includes(q) ||
        normalize(fn.en).includes(q) ||
        normalize(fn.category).includes(q) ||
        normalize(fn.description).includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Buscar función de Excel en español o inglés"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar BUSCARV, VLOOKUP, fecha..."
            className="h-9 rounded-lg border-line-strong bg-canvas pl-9 pr-8 text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-faint hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <p role="status" aria-live="polite" className="text-xs text-faint tabular-nums">
          {filtered.length} de {EXCEL_FUNCTIONS_MAP.length} funciones
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrar funciones por categoría"
        className="flex flex-wrap gap-1.5"
      >
        {(["Todas", ...EXCEL_FUNCTION_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(cat)}
              className={
                active
                  ? "cursor-pointer rounded-md border border-ink bg-ink px-2.5 py-1 text-xs font-medium text-white"
                  : "cursor-pointer rounded-md border border-line-strong bg-paper px-2.5 py-1 text-xs font-medium text-mute transition-colors hover:bg-wash hover:text-ink"
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-paper">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-wash text-[11px] font-semibold uppercase tracking-wider text-faint">
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Español</th>
              <th className="px-4 py-3">Inglés</th>
              <th className="px-4 py-3">Para qué sirve</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((fn) => (
              <tr
                key={`${fn.category}-${fn.es}-${fn.en}`}
                id={`fn-${fn.id}`}
                className="scroll-mt-24 transition-colors hover:bg-canvas"
              >
                <td className="px-4 py-2.5 text-xs text-faint">{fn.category}</td>
                <td className="px-4 py-2.5 font-mono text-xs font-semibold text-ink">
                  {fn.es}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs font-semibold text-mute">
                  {fn.en}
                </td>
                <td className="px-4 py-2.5 text-xs leading-relaxed text-mute">
                  {fn.description}
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-faint">
                  No hay funciones que coincidan con «{query}».
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
