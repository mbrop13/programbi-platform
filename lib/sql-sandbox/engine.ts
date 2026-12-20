/**
 * Controlador del motor SQL en el navegador (sql.js en Web Worker).
 * Incluye:
 * - Solo lectura (bloquea DDL/DML).
 * - Timeout estricto de 5 segundos (termina y recrea el worker si una consulta se cuelga).
 * - Límite de 1.000 filas mostradas en la tabla de resultados.
 */

import { SCHEMA_SQL, buildSandboxDatabase } from "./datos/generador";

export type SqlCellValue = string | number | null | Uint8Array;

export interface SqlQueryResult {
  columns: string[];
  rows: SqlCellValue[][];
  totalRows: number;
  truncated: boolean;
  durationMs: number;
}

const QUERY_TIMEOUT_MS = 5000;
const FORBIDDEN_RE =
  /^\s*(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|REPLACE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK)\b/i;

function stripLeadingComments(sql: string): string {
  let s = sql || "";
  while (true) {
    s = s.replace(/^\s+/, "");
    if (s.startsWith("--")) {
      const idx = s.indexOf("\n");
      s = idx === -1 ? "" : s.slice(idx + 1);
      continue;
    }
    if (s.startsWith("/*")) {
      const end = s.indexOf("*/");
      s = end === -1 ? "" : s.slice(end + 2);
      continue;
    }
    break;
  }
  return s;
}

export function isReadOnlyQuery(sql: string): boolean {
  const statements = sql
    .split(";")
    .map((part) => stripLeadingComments(part).trim())
    .filter(Boolean);
  if (statements.length === 0) return false;
  return statements.every((stmt) => !FORBIDDEN_RE.test(stmt));
}

type PendingCall = {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  timer: number;
};

export class SqlSandboxEngine {
  private worker: Worker | null = null;
  private readyPromise: Promise<void> | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingCall>();

  async init(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = this.spawnWorker();
    return this.readyPromise;
  }

  private async spawnWorker(): Promise<void> {
    if (typeof window === "undefined") {
      throw new Error("El motor SQL solo funciona en el navegador.");
    }
    const worker = new Worker("/workers/sql-sandbox.worker.js");
    this.worker = worker;

    worker.onmessage = (event) => {
      const { id, ok, result, error } = event.data as {
        id: number;
        ok: boolean;
        result?: unknown;
        error?: string;
      };
      const entry = this.pending.get(id);
      if (!entry) return;
      window.clearTimeout(entry.timer);
      this.pending.delete(id);
      if (ok) entry.resolve(result);
      else entry.reject(new Error(error || "Error al ejecutar la consulta SQL."));
    };

    worker.onerror = (ev) => {
      for (const [, entry] of this.pending) {
        window.clearTimeout(entry.timer);
        entry.reject(new Error(ev.message || "Error inesperado en el motor SQL."));
      }
      this.pending.clear();
    };

    const data = buildSandboxDatabase();
    await this.send({ type: "init", schemaSql: SCHEMA_SQL, data }, 15000);
  }

  private send(payload: Record<string, unknown>, timeoutMs: number): Promise<unknown> {
    if (!this.worker) {
      return Promise.reject(new Error("Motor SQL no disponible."));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        this.terminateAndRecover();
        reject(
          new Error(
            "La consulta excedió el límite de 5 segundos y fue detenida para no congelar tu navegador."
          )
        );
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.worker!.postMessage({ ...payload, id });
    });
  }

  private terminateAndRecover(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.readyPromise = null;
  }

  async runQuery(sql: string, maxRows = 1000): Promise<SqlQueryResult> {
    if (!isReadOnlyQuery(sql)) {
      throw new Error("En esta práctica solo se permiten consultas de lectura.");
    }
    await this.init();
    return (await this.send(
      { type: "query", sql, maxRows },
      QUERY_TIMEOUT_MS
    )) as SqlQueryResult;
  }

  async reset(): Promise<void> {
    if (!this.worker) {
      await this.init();
      return;
    }
    await this.send({ type: "reset" }, 10000);
  }

  dispose(): void {
    for (const [, entry] of this.pending) {
      window.clearTimeout(entry.timer);
    }
    this.pending.clear();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.readyPromise = null;
  }
}
