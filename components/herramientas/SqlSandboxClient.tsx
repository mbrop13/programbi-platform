"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Database,
  Eraser,
  Eye,
  Lightbulb,
  Loader2,
  MessageCircle,
  Play,
  RotateCcw,
  Table as TableIcon,
  Trash2,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trackEvent } from "@/lib/analytics/marketing";
import { TABLAS_ESQUEMA } from "@/lib/sql-sandbox/datos/generador";
import {
  SqlSandboxEngine,
  type SqlCellValue,
  type SqlQueryResult,
} from "@/lib/sql-sandbox/engine";
import {
  NIVEL_LABELS,
  RETOS_SQL,
  type NivelReto,
  type RetoSql,
} from "@/lib/sql-sandbox/retos";
import { validarResultado, type ValidationOutcome } from "@/lib/sql-sandbox/validador";
import { whatsappHref } from "@/lib/whatsapp";

const SqlEditorClient = dynamic(() => import("./SqlEditorClient"), {
  ssr: false,
  loading: () => <Skeleton className="h-[222px] w-full rounded-lg" />,
});

const PAGE_PATH = "/herramientas/practicar-sql";
const HERRAMIENTA_ID = "practicar-sql";
const STORAGE_KEY = "pb_sql_sandbox_v1";

interface ProgressState {
  resolvedIds: string[];
  hintsUsed: Record<string, { p1?: boolean; p2?: boolean; sol?: boolean }>;
  attempts: Record<string, number>;
  queries: Record<string, string>;
  lastRetoId: string;
}

const DEFAULT_PROGRESS: ProgressState = {
  resolvedIds: [],
  hintsUsed: {},
  attempts: {},
  queries: {},
  lastRetoId: RETOS_SQL[0]!.id,
};

function loadProgress(): ProgressState {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      resolvedIds: Array.isArray(parsed.resolvedIds) ? parsed.resolvedIds : [],
      hintsUsed: parsed.hintsUsed ?? {},
      attempts: parsed.attempts ?? {},
      queries: parsed.queries ?? {},
      lastRetoId: parsed.lastRetoId || RETOS_SQL[0]!.id,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(state: ProgressState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Almacenamiento lleno o bloqueado
  }
}

function formatCell(val: SqlCellValue) {
  if (val === null || val === undefined) {
    return <span className="font-mono text-[11px] text-faint">null</span>;
  }
  if (typeof val === "number") {
    return new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 }).format(val);
  }
  if (val instanceof Uint8Array) {
    return "[binario]";
  }
  return val;
}

function ResultTable({
  result,
  emptyLabel,
}: {
  result: SqlQueryResult | null;
  emptyLabel: string;
}) {
  const dataRows = useMemo(() => {
    if (!result) return [];
    return result.rows.map((row) => {
      const obj: Record<string, SqlCellValue> = {};
      result.columns.forEach((col, i) => {
        obj[String(i)] = row[i] ?? null;
      });
      return obj;
    });
  }, [result]);

  const columns = useMemo<LegacyColumnDef<Record<string, SqlCellValue>>[]>(() => {
    if (!result) return [];
    return result.columns.map((col, idx) => {
      const sample = result.rows.find((r) => r[idx] !== null)?.[idx];
      const isNum = typeof sample === "number";
      return {
        id: `${col}_${idx}`,
        accessorFn: (row) => row[String(idx)],
        header: () => (
          <div className="flex flex-col">
            <span className="font-mono text-[11px] font-semibold text-ink normal-case">
              {col}
            </span>
            <span className="text-[10px] font-normal text-faint normal-case">
              {isNum ? "num" : sample === undefined ? "val" : "texto"}
            </span>
          </div>
        ),
        cell: (info) => (
          <span
            className={
              isNum
                ? "block text-right font-mono text-xs tabular-nums text-ink"
                : "block whitespace-nowrap font-mono text-xs text-ink"
            }
          >
            {formatCell(info.getValue() as SqlCellValue)}
          </span>
        ),
      };
    });
  }, [result]);

  const table = useLegacyTable({
    data: dataRows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (!result) {
    return (
      <div className="flex h-36 items-center justify-center rounded-lg border border-dashed border-line text-xs text-faint">
        {emptyLabel}
      </div>
    );
  }

  if (result.columns.length === 0 || result.rows.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-canvas px-4 py-6 text-center text-xs text-faint">
        La consulta no devolvió filas ({result.durationMs} ms).
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="max-h-[300px] overflow-auto rounded-lg border border-line bg-paper">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 border-b border-line bg-wash">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th key={header.id} className="whitespace-nowrap px-3 py-2">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-line">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-canvas">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-1.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-faint tabular-nums">
        <span>
          {result.totalRows.toLocaleString("es-CL")} filas · {result.columns.length} columnas ·{" "}
          {result.durationMs} ms
        </span>
        {result.truncated ? (
          <span className="font-medium text-amber-800">
            Mostrando las primeras 1.000 filas (resultado truncado).
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function SqlSandboxClient() {
  const prefersReduced = useReducedMotion();
  const engineRef = useRef<SqlSandboxEngine | null>(null);
  const [engineStatus, setEngineStatus] = useState<"loading" | "ready" | "error">("loading");
  const [engineError, setEngineError] = useState<string | null>(null);

  const [progress, setProgress] = useState<ProgressState>(DEFAULT_PROGRESS);
  const [activeRetoId, setActiveRetoId] = useState<string>(RETOS_SQL[0]!.id);
  const [sqlText, setSqlText] = useState<string>(RETOS_SQL[0]!.consulta_inicial);
  const [fontSize, setFontSize] = useState<number>(14);

  const [running, setRunning] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [userResult, setUserResult] = useState<SqlQueryResult | null>(null);
  const [expectedResult, setExpectedResult] = useState<SqlQueryResult | null>(null);
  const [validation, setValidation] = useState<ValidationOutcome | null>(null);
  const [resultTab, setResultTab] = useState<"user" | "expected">("user");
  const [mobileTab, setMobileTab] = useState<"reto" | "editor" | "resultado">("editor");

  const [previewTable, setPreviewTable] = useState<string | null>(null);
  const [previewResult, setPreviewResult] = useState<SqlQueryResult | null>(null);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [levelBanner, setLevelBanner] = useState<NivelReto | null>(null);
  const [splitPct, setSplitPct] = useState<number>(40);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeReto = useMemo<RetoSql>(
    () => RETOS_SQL.find((r) => r.id === activeRetoId) ?? RETOS_SQL[0]!,
    [activeRetoId]
  );

  const hints = progress.hintsUsed[activeReto.id] ?? {};
  const isResolved = progress.resolvedIds.includes(activeReto.id);
  const attemptsCount = progress.attempts[activeReto.id] ?? 0;

  const waUrl = useMemo(
    () =>
      whatsappHref({
        page: PAGE_PATH,
        intent: "curso",
        course: "SQL Server",
        country: "cl",
        customText: `Hola, vengo de ${PAGE_PATH} y quiero pedir información de la clase gratis del curso de SQL Server.`,
      }),
    []
  );

  // Inicializar progreso desde localStorage y motor SQLite WASM
  useEffect(() => {
    const loaded = loadProgress();
    const initialReto =
      RETOS_SQL.find((r) => r.id === loaded.lastRetoId) ?? RETOS_SQL[0]!;
    window.requestAnimationFrame(() => {
      setProgress(loaded);
      setActiveRetoId(initialReto.id);
      setSqlText(loaded.queries[initialReto.id] ?? initialReto.consulta_inicial);
    });

    trackEvent("herramienta_view", {
      herramienta: HERRAMIENTA_ID,
      page_path: PAGE_PATH,
    });

    const engine = new SqlSandboxEngine();
    engineRef.current = engine;
    engine
      .init()
      .then(() => setEngineStatus("ready"))
      .catch((err) => {
        setEngineStatus("error");
        setEngineError(
          err instanceof Error ? err.message : "No se pudo iniciar el motor SQL en tu navegador."
        );
      });

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const persist = useCallback((next: ProgressState) => {
    setProgress(next);
    saveProgress(next);
  }, []);

  const selectReto = useCallback(
    (reto: RetoSql) => {
      setActiveRetoId(reto.id);
      setSqlText(progress.queries[reto.id] ?? reto.consulta_inicial);
      setQueryError(null);
      setValidation(null);
      setUserResult(null);
      setExpectedResult(null);
      setResultTab("user");
      setLevelBanner(null);
      persist({ ...progress, lastRetoId: reto.id });
    },
    [progress, persist]
  );

  const handleSqlChange = useCallback(
    (val: string) => {
      setSqlText(val);
      const next: ProgressState = {
        ...progress,
        queries: { ...progress.queries, [activeReto.id]: val },
      };
      setProgress(next);
      saveProgress(next);
    },
    [progress, activeReto.id]
  );

  const executeUserQuery = useCallback(async (): Promise<SqlQueryResult | null> => {
    const engine = engineRef.current;
    if (!engine || engineStatus !== "ready") return null;
    setRunning(true);
    setQueryError(null);
    setValidation(null);
    try {
      const res = await engine.runQuery(sqlText, 1000);
      setUserResult(res);
      setResultTab("user");
      setMobileTab("resultado");
      trackEvent("herramienta_usar", {
        herramienta: HERRAMIENTA_ID,
        reto_id: activeReto.id,
        nivel: activeReto.nivel,
      });
      return res;
    } catch (err) {
      setQueryError(err instanceof Error ? err.message : "Error al ejecutar la consulta.");
      setUserResult(null);
      return null;
    } finally {
      setRunning(false);
    }
  }, [engineStatus, sqlText, activeReto.id, activeReto.nivel]);

  const loadExpectedResult = useCallback(async (): Promise<SqlQueryResult | null> => {
    if (expectedResult) return expectedResult;
    const engine = engineRef.current;
    if (!engine || engineStatus !== "ready") return null;
    try {
      const res = await engine.runQuery(activeReto.solucion, 1000);
      setExpectedResult(res);
      return res;
    } catch (err) {
      setQueryError(
        err instanceof Error ? err.message : "No se pudo calcular el resultado esperado."
      );
      return null;
    }
  }, [engineStatus, activeReto.solucion, expectedResult]);

  const handleCheck = useCallback(async () => {
    const userRes = await executeUserQuery();
    if (!userRes) return;
    const expRes = await loadExpectedResult();
    if (!expRes) return;

    const outcome = validarResultado(userRes, expRes, activeReto.orden_importa);
    setValidation(outcome);

    const nextAttempts = (progress.attempts[activeReto.id] ?? 0) + 1;
    const wasResolved = progress.resolvedIds.includes(activeReto.id);
    const nextResolved =
      outcome.correct && !wasResolved
        ? [...progress.resolvedIds, activeReto.id]
        : progress.resolvedIds;

    const nextProgress: ProgressState = {
      ...progress,
      resolvedIds: nextResolved,
      attempts: { ...progress.attempts, [activeReto.id]: nextAttempts },
    };
    persist(nextProgress);

    trackEvent("sql_reto_comprobar", {
      reto_id: activeReto.id,
      nivel: activeReto.nivel,
      correcto: outcome.correct,
    });

    if (outcome.correct && !wasResolved) {
      const h = progress.hintsUsed[activeReto.id] ?? {};
      const pistasUsadas = Number(Boolean(h.p1)) + Number(Boolean(h.p2));
      trackEvent("sql_reto_resuelto", {
        reto_id: activeReto.id,
        nivel: activeReto.nivel,
        pistas_usadas: pistasUsadas,
        intentos: nextAttempts,
      });

      const levelRetos = RETOS_SQL.filter((r) => r.nivel === activeReto.nivel);
      const levelDone = levelRetos.every((r) => nextResolved.includes(r.id));
      if (levelDone) {
        setLevelBanner(activeReto.nivel);
        trackEvent("sql_nivel_completado", { nivel: activeReto.nivel });
      }
      if (nextResolved.length === RETOS_SQL.length) {
        const totalHints = Object.values(progress.hintsUsed).reduce(
          (acc, x) => acc + Number(Boolean(x.p1)) + Number(Boolean(x.p2)),
          0
        );
        trackEvent("sql_practica_completada", { pistas_usadas_total: totalHints });
      }
    }
  }, [executeUserQuery, loadExpectedResult, activeReto, progress, persist]);

  const handleResetDb = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    setEngineStatus("loading");
    setQueryError(null);
    try {
      await engine.reset();
      setEngineStatus("ready");
      setUserResult(null);
      setExpectedResult(null);
      setValidation(null);
    } catch (err) {
      setEngineStatus("error");
      setEngineError(err instanceof Error ? err.message : "No se pudo reiniciar la base.");
    }
  }, []);

  const revealHint = (tipo: "p1" | "p2" | "sol") => {
    const prev = progress.hintsUsed[activeReto.id] ?? {};
    if (prev[tipo]) return;
    persist({
      ...progress,
      hintsUsed: {
        ...progress.hintsUsed,
        [activeReto.id]: { ...prev, [tipo]: true },
      },
    });
    trackEvent("sql_reto_ayuda", {
      reto_id: activeReto.id,
      tipo: tipo === "p1" ? "pista_1" : tipo === "p2" ? "pista_2" : "solucion",
    });
  };

  const handlePreviewTable = async (tableName: string) => {
    const engine = engineRef.current;
    if (!engine || engineStatus !== "ready") return;
    if (previewTable === tableName) {
      setPreviewTable(null);
      setPreviewResult(null);
      return;
    }
    try {
      const res = await engine.runQuery(`SELECT * FROM ${tableName} LIMIT 5;`, 5);
      setPreviewTable(tableName);
      setPreviewResult(res);
    } catch {
      setPreviewTable(null);
      setPreviewResult(null);
    }
  };

  const insertIntoEditor = (token: string) => {
    const next = sqlText.trimEnd() ? `${sqlText.trimEnd()} ${token}` : token;
    handleSqlChange(next);
  };

  const handleResetProgress = () => {
    setResetDialogOpen(false);
    setLevelBanner(null);
    setValidation(null);
    setSqlText(RETOS_SQL[0]!.consulta_inicial);
    setActiveRetoId(RETOS_SQL[0]!.id);
    persist(DEFAULT_PROGRESS);
  };

  // Divisor redimensionable con mouse en escritorio
  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const onMove = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.max(28, Math.min(58, pct)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const progressPct = Math.round((progress.resolvedIds.length / RETOS_SQL.length) * 100);
  const nextReto = RETOS_SQL[activeReto.numero] ?? null;

  const leftPanel = (
    <div className="flex h-full flex-col gap-4 rounded-xl border border-line bg-paper p-4">
      {/* Progreso */}
      <div className="space-y-2 border-b border-line pb-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">
            Progreso:{" "}
            <span className="font-mono tabular-nums">
              {progress.resolvedIds.length}/{RETOS_SQL.length}
            </span>{" "}
            retos
          </span>
          <button
            type="button"
            onClick={() => setResetDialogOpen(true)}
            className="cursor-pointer text-[11px] text-faint underline underline-offset-2 hover:text-ink"
          >
            Reiniciar progreso
          </button>
        </div>
        <Progress value={progressPct} className="h-1.5" />
      </div>

      {/* Selector de retos por nivel */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
          Retos
        </p>
        <ScrollArea className="max-h-[168px] pr-2">
          <div className="space-y-2.5">
            {(["basico", "intermedio", "avanzado"] as const).map((nivel) => (
              <div key={nivel} className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-faint">
                  {NIVEL_LABELS[nivel]}
                </p>
                <div className="flex flex-wrap gap-1">
                  {RETOS_SQL.filter((r) => r.nivel === nivel).map((r) => {
                    const done = progress.resolvedIds.includes(r.id);
                    const active = r.id === activeReto.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        title={`${r.numero}. ${r.titulo}`}
                        onClick={() => selectReto(r)}
                        className={
                          active
                            ? "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border border-ink bg-ink px-2 font-mono text-xs font-semibold text-white"
                            : done
                              ? "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 px-2 font-mono text-xs font-semibold text-emerald-800"
                              : "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border border-line-strong bg-canvas px-2 font-mono text-xs text-mute hover:text-ink"
                        }
                      >
                        {done ? <Check className="mr-0.5 h-3 w-3" aria-hidden="true" /> : null}
                        {r.numero}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Enunciado */}
      <div className="space-y-2.5 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="border-line-strong text-[11px]">
            Reto {activeReto.numero} · {NIVEL_LABELS[activeReto.nivel]}
          </Badge>
          {isResolved ? (
            <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px]">
              Resuelto
            </Badge>
          ) : null}
        </div>
        <h2 className="text-base font-bold tracking-tight text-ink">
          {activeReto.titulo}
        </h2>
        <p className="text-sm leading-relaxed text-mute">{activeReto.enunciado}</p>
        <div className="flex flex-wrap gap-1.5">
          {activeReto.conceptos.map((c) => (
            <span
              key={c}
              className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-mute"
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      {/* Pistas progresivas y solución */}
      <div className="space-y-2 border-t border-line pt-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => revealHint("p1")}
            className="h-7 rounded-md border-line-strong px-2.5 text-xs"
          >
            <Lightbulb className="mr-1 h-3 w-3" aria-hidden="true" />
            {hints.p1 ? "Pista 1" : "Ver pista 1"}
          </Button>
          {hints.p1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => revealHint("p2")}
              className="h-7 rounded-md border-line-strong px-2.5 text-xs"
            >
              {hints.p2 ? "Pista 2" : "Ver pista 2"}
            </Button>
          ) : null}
          {hints.p2 || attemptsCount >= 3 || isResolved ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => revealHint("sol")}
              className="h-7 rounded-md border-line-strong px-2.5 text-xs"
            >
              <Eye className="mr-1 h-3 w-3" aria-hidden="true" />
              Ver solución
            </Button>
          ) : null}
        </div>

        {hints.p1 ? (
          <div className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-mute">
            <strong className="text-ink">Pista 1:</strong> {activeReto.pista_1}
          </div>
        ) : null}
        {hints.p2 ? (
          <pre className="overflow-x-auto rounded-lg border border-line bg-canvas p-3 font-mono text-[11px] leading-relaxed text-ink">
            {activeReto.pista_2}
          </pre>
        ) : null}
        {hints.sol ? (
          <div className="space-y-2 rounded-lg border border-line bg-wash/60 p-3">
            <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-ink">
              {activeReto.solucion}
            </pre>
            <p className="text-xs leading-relaxed text-mute">{activeReto.explicacion}</p>
            <div className="pt-1 text-xs">
              <Link
                href="/cursos/sql-server"
                onClick={() =>
                  trackEvent("click_cta_herramienta", {
                    herramienta: HERRAMIENTA_ID,
                    destino: "/cursos/sql-server",
                    tipo: "curso",
                  })
                }
                className="font-semibold text-ink underline underline-offset-4 hover:opacity-80"
              >
                Ver temario del curso de SQL Server →
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      {/* Esquema interactivo */}
      <div className="space-y-1.5 border-t border-line pt-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
          <Database className="h-3.5 w-3.5" aria-hidden="true" />
          Esquema de base de datos (CLP)
        </p>
        <p className="text-[11px] text-faint">
          Clic en una tabla o columna para insertarla en el editor.
        </p>
        <Accordion type="single" collapsible className="w-full">
          {TABLAS_ESQUEMA.map((tabla) => (
            <AccordionItem key={tabla.name} value={tabla.name} className="border-line">
              <AccordionTrigger className="py-2 text-xs hover:no-underline">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink">
                  <TableIcon className="h-3 w-3 text-faint" aria-hidden="true" />
                  {tabla.name}
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-2.5">
                <p className="text-[11px] text-faint">{tabla.description}</p>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => insertIntoEditor(tabla.name)}
                    className="cursor-pointer rounded border border-line-strong bg-paper px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink hover:bg-wash"
                  >
                    + {tabla.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePreviewTable(tabla.name)}
                    className="cursor-pointer rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-mute hover:text-ink"
                  >
                    {previewTable === tabla.name ? "Ocultar 5 filas" : "Ver 5 filas"}
                  </button>
                </div>
                <ul className="space-y-0.5 font-mono text-[11px]">
                  {tabla.columns.map((col) => (
                    <li key={col.name} className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => insertIntoEditor(col.name)}
                        className="cursor-pointer text-left text-ink hover:underline"
                        title={col.description}
                      >
                        {col.name}
                      </button>
                      <span className="text-[10px] text-faint">{col.type}</span>
                    </li>
                  ))}
                </ul>
                {previewTable === tabla.name && previewResult ? (
                  <div className="pt-2">
                    <ResultTable result={previewResult} emptyLabel="" />
                  </div>
                ) : null}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );

  const rightPanel = (
    <div className="flex h-full min-w-0 flex-col gap-3 rounded-xl border border-line bg-paper p-4">
      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            disabled={engineStatus !== "ready" || running}
            onClick={() => void executeUserQuery()}
            className="h-8 rounded-lg px-3 text-xs font-semibold"
          >
            {running ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            )}
            Ejecutar
            <span className="ml-1.5 hidden font-mono text-[10px] opacity-75 sm:inline">
              Ctrl+Enter
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={engineStatus !== "ready" || running}
            onClick={() => void handleCheck()}
            className="h-8 rounded-lg border-line-strong px-3 text-xs font-semibold"
          >
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Comprobar respuesta
          </Button>
        </div>

        <div className="flex items-center gap-1.5">
          <Select
            value={String(fontSize)}
            onValueChange={(v) => setFontSize(Number(v))}
          >
            <SelectTrigger
              size="sm"
              aria-label="Tamaño de fuente del editor"
              className="h-8 w-[74px] rounded-md border-line-strong bg-canvas text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="13">13px</SelectItem>
              <SelectItem value="14">14px</SelectItem>
              <SelectItem value="16">16px</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleSqlChange("")}
            aria-label="Limpiar editor"
            className="h-8 px-2 text-xs text-faint hover:text-ink"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleResetDb()}
            aria-label="Reiniciar base de datos"
            title="Reiniciar base de datos"
            className="h-8 px-2 text-xs text-faint hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Estado de carga del motor */}
      {engineStatus === "loading" ? (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-mute">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Cargando base de datos de práctica (18.000 ventas en tu navegador)...</span>
        </div>
      ) : engineStatus === "error" ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{engineError || "Error cargando el motor SQL."}</span>
        </div>
      ) : null}

      {/* Editor CodeMirror */}
      <SqlEditorClient
        value={sqlText}
        onChange={handleSqlChange}
        onRun={() => void executeUserQuery()}
        fontSize={fontSize}
      />
      <p className="text-[11px] text-faint">
        Atajos: <kbd className="rounded border border-line px-1 font-mono">Ctrl+Enter</kbd> para
        ejecutar · <kbd className="rounded border border-line px-1 font-mono">Tab</kbd> para salir
        del editor. Solo se permiten consultas de lectura.
      </p>

      {/* Mensaje de validación */}
      {validation ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={prefersReduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className={
            validation.correct
              ? "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-950"
              : "flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
          }
        >
          <div className="flex items-start gap-2">
            {validation.correct ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            )}
            <span>{validation.reason}</span>
          </div>
          {validation.correct && nextReto ? (
            <Button
              type="button"
              size="sm"
              onClick={() => selectReto(nextReto)}
              className="h-7 rounded-md bg-emerald-800 px-3 text-xs text-white hover:bg-emerald-900"
            >
              Siguiente reto
              <ChevronRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : null}
        </motion.div>
      ) : null}

      {/* Cierre de nivel o práctica completa */}
      {levelBanner ? (
        <div className="rounded-lg border border-line-strong bg-wash p-4">
          <p className="text-xs font-semibold text-ink">
            {progress.resolvedIds.length === RETOS_SQL.length
              ? "Completaste los 18 retos de SQL."
              : `Completaste el nivel ${NIVEL_LABELS[levelBanner]}.`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-mute">
            ¿Quieres practicar SQL con un profesor en vivo? Revisa el temario y precios del curso
            de SQL Server. Incluye <strong className="text-ink">clase gratis</strong> y{" "}
            <strong className="text-ink">3 cuotas sin interés</strong>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/cursos/sql-server"
              onClick={() =>
                trackEvent("click_cta_herramienta", {
                  herramienta: HERRAMIENTA_ID,
                  destino: "/cursos/sql-server",
                  tipo: "curso",
                })
              }
              className="inline-flex h-8 items-center gap-1 rounded-md bg-ink px-3 text-xs font-semibold text-white no-underline hover:opacity-90"
            >
              Temario y precios
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-tracked="1"
              onClick={() =>
                trackEvent("click_cta_herramienta", {
                  herramienta: HERRAMIENTA_ID,
                  destino: "whatsapp_clase_gratis",
                  tipo: "whatsapp",
                })
              }
              className="inline-flex h-8 items-center gap-1 rounded-md border border-line-strong bg-paper px-3 text-xs font-semibold text-ink no-underline hover:bg-canvas"
            >
              <MessageCircle className="h-3 w-3" aria-hidden="true" />
              Pedir clase gratis
            </a>
          </div>
        </div>
      ) : null}

      {/* Error de ejecución SQL */}
      {queryError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
        >
          <p className="font-semibold">Error al ejecutar la consulta</p>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-[11px]">{queryError}</pre>
        </div>
      ) : null}

      {/* Resultados */}
      <Tabs
        value={resultTab}
        onValueChange={(v) => {
          const next = v === "expected" ? "expected" : "user";
          setResultTab(next);
          if (next === "expected") void loadExpectedResult();
        }}
        className="w-full gap-2"
      >
        <TabsList className="h-9 rounded-lg border border-line bg-wash p-0.5">
          <TabsTrigger value="user" className="rounded-md px-3 text-xs">
            Tu resultado
          </TabsTrigger>
          <TabsTrigger value="expected" className="rounded-md px-3 text-xs">
            Resultado esperado
          </TabsTrigger>
        </TabsList>

        <TabsContent value="user">
          <ResultTable
            result={userResult}
            emptyLabel='Pulsa "Ejecutar" (Ctrl+Enter) para ver los resultados aquí.'
          />
        </TabsContent>
        <TabsContent value="expected">
          <ResultTable
            result={expectedResult}
            emptyLabel="Cargando resultado esperado..."
          />
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <section aria-label="Sandbox interactivo de SQL" className="w-full">
      {/* Móvil / Tablet: pestañas apiladas */}
      <div className="lg:hidden">
        <Tabs
          value={mobileTab}
          onValueChange={(v) => {
            if (v === "reto" || v === "editor" || v === "resultado") setMobileTab(v);
          }}
          className="w-full gap-3"
        >
          <TabsList className="grid w-full grid-cols-3 rounded-lg border border-line bg-wash p-0.5">
            <TabsTrigger value="reto" className="rounded-md text-xs">
              Reto
            </TabsTrigger>
            <TabsTrigger value="editor" className="rounded-md text-xs">
              Editor
            </TabsTrigger>
            <TabsTrigger value="resultado" className="rounded-md text-xs">
              Resultado
            </TabsTrigger>
          </TabsList>
          <TabsContent value="reto">{leftPanel}</TabsContent>
          <TabsContent value="editor">{rightPanel}</TabsContent>
          <TabsContent value="resultado">
            <div className="rounded-xl border border-line bg-paper p-4">
              <ResultTable
                result={userResult}
                emptyLabel="Ejecuta una consulta en la pestaña Editor."
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Escritorio: 2 paneles redimensionables */}
      <div ref={containerRef} className="hidden items-stretch lg:flex">
        <div style={{ width: `${splitPct}%` }} className="min-w-0 shrink-0">
          {leftPanel}
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Redimensionar paneles"
          tabIndex={0}
          onMouseDown={startResize}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setSplitPct((p) => Math.max(28, p - 2));
            if (e.key === "ArrowRight") setSplitPct((p) => Math.min(58, p + 2));
          }}
          className="mx-1.5 flex w-2 shrink-0 cursor-col-resize items-center justify-center rounded hover:bg-wash focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span className="h-12 w-0.5 rounded-full bg-line-strong" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">{rightPanel}</div>
      </div>

      {/* Confirmación reiniciar progreso */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Reiniciar tu progreso?</DialogTitle>
            <DialogDescription>
              Se borrarán los retos marcados como resueltos, las pistas vistas y las consultas
              guardadas en este navegador.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleResetProgress}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
