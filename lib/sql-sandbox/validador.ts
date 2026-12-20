/**
 * Validador de resultados SQL: compara los datos retornados por el usuario
 * contra la solución oficial (sin comparar texto).
 *
 * - Tolerancia numérica: 0.01 para decimales.
 * - Nulos comparados como nulos.
 * - Orden verificado solo cuando `ordenImporta` es `true`.
 */

import type { SqlCellValue, SqlQueryResult } from "./engine";

export interface ValidationOutcome {
  correct: boolean;
  reason: string;
}

const NUMERIC_TOLERANCE = 0.01;

function normalizeCell(val: SqlCellValue): string | number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "number") return Number.isFinite(val) ? val : String(val);
  if (val instanceof Uint8Array) return new TextDecoder().decode(val);
  return String(val).trim();
}

function cellsEqual(a: SqlCellValue, b: SqlCellValue): boolean {
  const na = normalizeCell(a);
  const nb = normalizeCell(b);
  if (na === null && nb === null) return true;
  if (na === null || nb === null) return false;
  if (typeof na === "number" && typeof nb === "number") {
    return Math.abs(na - nb) <= NUMERIC_TOLERANCE;
  }
  return String(na) === String(nb);
}

function rowKey(row: SqlCellValue[]): string {
  return JSON.stringify(
    row.map((v) => {
      const n = normalizeCell(v);
      if (typeof n === "number") {
        // Redondear a 2 decimales para ordenar/agrupar con la misma tolerancia.
        return Math.round(n * 100) / 100;
      }
      return n;
    })
  );
}

function rowsEqual(a: SqlCellValue[], b: SqlCellValue[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!cellsEqual(a[i] ?? null, b[i] ?? null)) return false;
  }
  return true;
}

export function validarResultado(
  usuario: SqlQueryResult,
  esperado: SqlQueryResult,
  ordenImporta: boolean
): ValidationOutcome {
  if (usuario.columns.length !== esperado.columns.length) {
    return {
      correct: false,
      reason: `Se esperaban ${esperado.columns.length} columnas y tu consulta devolvió ${usuario.columns.length}. Revisa el SELECT.`,
    };
  }

  if (usuario.totalRows !== esperado.totalRows) {
    return {
      correct: false,
      reason: `Se esperaban ${esperado.totalRows} filas y tu consulta devolvió ${usuario.totalRows}. Revisa filtros, JOINs o GROUP BY.`,
    };
  }

  if (usuario.rows.length === 0 && esperado.rows.length === 0) {
    return { correct: true, reason: "Resultado correcto." };
  }

  // Comparación en orden directo
  const exactInOrder = usuario.rows.every((r, idx) =>
    rowsEqual(r, esperado.rows[idx]!)
  );
  if (exactInOrder) {
    return { correct: true, reason: "Resultado correcto." };
  }

  // Comparación como multiconjunto (ordenando canónicamente)
  const uSorted = [...usuario.rows].sort((a, b) =>
    rowKey(a).localeCompare(rowKey(b))
  );
  const eSorted = [...esperado.rows].sort((a, b) =>
    rowKey(a).localeCompare(rowKey(b))
  );
  const sameSet = uSorted.every((r, idx) => rowsEqual(r, eSorted[idx]!));

  if (sameSet) {
    if (ordenImporta) {
      return {
        correct: false,
        reason: "Las filas coinciden, pero el orden no es el esperado. Revisa la cláusula ORDER BY.",
      };
    }
    return { correct: true, reason: "Resultado correcto." };
  }

  // Buscar primera fila diferente para dar pista útil
  for (let i = 0; i < Math.min(uSorted.length, eSorted.length); i++) {
    if (!rowsEqual(uSorted[i]!, eSorted[i]!)) {
      return {
        correct: false,
        reason:
          "Los valores no coinciden con el resultado esperado. Compara la pestaña «Resultado esperado» con tu salida.",
      };
    }
  }

  return {
    correct: false,
    reason: "Los valores no coinciden con el resultado esperado.",
  };
}
