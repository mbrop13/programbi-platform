import "server-only";
import {
  ATTRIBUTION_COLUMN_NAMES,
  isMissingAttributionColumnError,
  pickNonNullAttributionColumns,
  stripAttributionColumns,
  type AttributionDbColumns,
} from "@/lib/attribution";
import type { createAdminClient } from "@/lib/supabase/server";

type AdminClient = ReturnType<typeof createAdminClient>;

type SupabaseResult<T = unknown> = {
  data?: T;
  error: { code?: string; message?: string } | null;
};

const SELECT_COLUMNS = ATTRIBUTION_COLUMN_NAMES.join(", ");

/**
 * Reads attribution columns from `payments` without touching the main payment query.
 * Returns `{}` if the columns don't exist yet or the lookup fails.
 */
export async function readPaymentAttribution(
  adminDb: AdminClient,
  lookup: { id?: string | null; flowOrder?: string | null },
): Promise<Partial<AttributionDbColumns>> {
  try {
    if (lookup.id) {
      const { data, error } = await adminDb
        .from("payments")
        .select(SELECT_COLUMNS)
        .eq("id", lookup.id)
        .maybeSingle();
      if (!error && data && typeof data === "object") {
        return pickNonNullAttributionColumns(data as unknown as Record<string, unknown>);
      }
      if (error && isMissingAttributionColumnError(error)) return {};
    }

    if (lookup.flowOrder) {
      const { data, error } = await adminDb
        .from("payments")
        .select(SELECT_COLUMNS)
        .eq("flow_order", lookup.flowOrder)
        .maybeSingle();
      if (!error && data && typeof data === "object") {
        return pickNonNullAttributionColumns(data as unknown as Record<string, unknown>);
      }
    }
  } catch {
    // Non-blocking: never break payment return/webhook/activation on attribution lookup.
  }
  return {};
}

/**
 * Runs a single-row insert/upsert containing attribution columns and gracefully
 * retries without those columns if the migration has not been applied yet.
 */
export async function runWithAttributionFallback<T = unknown>(
  row: Record<string, unknown>,
  op: (payload: Record<string, unknown>) => PromiseLike<SupabaseResult<T>>,
): Promise<SupabaseResult<T>> {
  const first = await op(row);
  if (first.error && isMissingAttributionColumnError(first.error)) {
    console.warn(
      "[attribution] Columnas UTM no disponibles aún; guardando sin columnas de atribución.",
    );
    return await op(stripAttributionColumns(row));
  }
  return first;
}

/**
 * Runs a multi-row insert/upsert containing attribution columns and gracefully
 * retries without those columns if the migration has not been applied yet.
 */
export async function runRowsWithAttributionFallback<T = unknown>(
  rows: Record<string, unknown>[],
  op: (payload: Record<string, unknown>[]) => PromiseLike<SupabaseResult<T>>,
): Promise<SupabaseResult<T>> {
  const first = await op(rows);
  if (first.error && isMissingAttributionColumnError(first.error)) {
    console.warn(
      "[attribution] Columnas UTM no disponibles aún; guardando sin columnas de atribución.",
    );
    return await op(rows.map((r) => stripAttributionColumns(r)));
  }
  return first;
}
