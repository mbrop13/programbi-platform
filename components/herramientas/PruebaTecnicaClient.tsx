"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { textoCuotas } from "@/config/cuotas";
import { trackEvent, trackGenerateLead } from "@/lib/analytics/marketing";
import { captureAndReadAttribution } from "@/lib/utm";
import { SYNTAX_TOKEN_COLOR, tokenizeCode } from "@/lib/guias/syntax";
import { RECURSO_PRUEBA_TECNICA_DATOS } from "@/lib/leads-magnet";
import {
  AREAS_META,
  DIFICULTAD_LABEL,
  PREGUNTAS_PRUEBA_TECNICA,
  type AreaId,
  type OpcionId,
} from "@/lib/prueba-tecnica/preguntas";
import {
  evaluarPruebaTecnica,
  type DiagnosticoResultado,
} from "@/lib/prueba-tecnica/diagnostico";
import { descargarPlanEstudioPdf } from "@/lib/prueba-tecnica/pdf";

const STORAGE_KEY = "pb_prueba_tecnica_v1";
const PAGE_PATH = "/herramientas/prueba-tecnica-datos";
const TOTAL_PREGUNTAS = PREGUNTAS_PRUEBA_TECNICA.length;

type EstadoGuardado = {
  started: boolean;
  finished: boolean;
  currentIndex: number;
  answers: Partial<Record<string, OpcionId>>;
  elapsedSeconds: number;
};

const ESTADO_INICIAL: EstadoGuardado = {
  started: false,
  finished: false,
  currentIndex: 0,
  answers: {},
  elapsedSeconds: 0,
};

const CHART_CONFIG: ChartConfig = {
  porcentaje: {
    label: "Puntaje (%)",
    color: "#0b63c5",
  },
  excel: {
    label: "Excel",
    color: AREAS_META.excel.color,
  },
  sql: {
    label: "SQL",
    color: AREAS_META.sql.color,
  },
  power_bi: {
    label: "Power BI / DAX",
    color: AREAS_META.power_bi.color,
  },
};

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function CodeBlock({
  lenguaje,
  contenido,
}: {
  lenguaje: "excel" | "sql" | "dax";
  contenido: string;
}) {
  const lines = React.useMemo(() => contenido.split("\n"), [contenido]);
  const langLabel =
    lenguaje === "excel" ? "Excel" : lenguaje === "sql" ? "SQL" : "DAX";

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#0f172a] text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400">
        <span>{langLabel}</span>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
        <code>
          {lines.map((line, i) => {
            const tokens = tokenizeCode(line, lenguaje);
            return (
              <div key={i} className="min-h-[1.35em]">
                {tokens.map((tok, j) => (
                  <span
                    key={j}
                    style={{
                      color:
                        tok.type === "plain"
                          ? "#e2e8f0"
                          : SYNTAX_TOKEN_COLOR[tok.type],
                    }}
                  >
                    {tok.value}
                  </span>
                ))}
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

function AreaBadge({ area }: { area: AreaId }) {
  const meta = AREAS_META[area];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink"
    >
      <span
        aria-hidden="true"
        className="size-2 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  );
}

export default function PruebaTecnicaClient() {
  const reducedMotion = useReducedMotion();
  const [hydrated, setHydrated] = React.useState(false);
  const [state, setState] = React.useState<EstadoGuardado>(ESTADO_INICIAL);
  const [timerPaused, setTimerPaused] = React.useState(false);
  const [chartView, setChartView] = React.useState<"radar" | "barras">("radar");
  const [copied, setCopied] = React.useState(false);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  // Email opcional para guardar plan de estudio
  const [email, setEmail] = React.useState("");
  const [honeypot, setHoneypot] = React.useState("");
  const [mountedAt, setMountedAt] = React.useState<number>(0);
  const [emailStatus, setEmailStatus] = React.useState<
    "idle" | "loading" | "ok" | "error"
  >("idle");
  const [emailError, setEmailError] = React.useState("");

  const viewTrackedRef = React.useRef(false);
  const finTrackedRef = React.useRef(false);

  // Hidratar desde localStorage
  React.useEffect(() => {
    setMountedAt(Date.now());
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<EstadoGuardado>;
        if (parsed && typeof parsed === "object") {
          setState({
            started: Boolean(parsed.started),
            finished: Boolean(parsed.finished),
            currentIndex: Math.min(
              TOTAL_PREGUNTAS - 1,
              Math.max(0, Number(parsed.currentIndex) || 0)
            ),
            answers:
              parsed.answers && typeof parsed.answers === "object"
                ? parsed.answers
                : {},
            elapsedSeconds: Math.max(0, Number(parsed.elapsedSeconds) || 0),
          });
        }
      }
    } catch {
      // ignorar errores de storage
    } finally {
      setHydrated(true);
    }

    if (!viewTrackedRef.current) {
      viewTrackedRef.current = true;
      trackEvent("herramienta_view", {
        herramienta: "prueba-tecnica-datos",
        page_path: PAGE_PATH,
      });
    }
  }, []);

  // Persistir progreso
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignorar errores de storage
    }
  }, [hydrated, state]);

  // Cronómetro opcional discreto (sin penalización)
  React.useEffect(() => {
    if (!hydrated || !state.started || state.finished || timerPaused) return;
    const id = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [hydrated, state.started, state.finished, timerPaused]);

  const diagnostico: DiagnosticoResultado | null = React.useMemo(() => {
    if (!state.finished) return null;
    return evaluarPruebaTecnica(state.answers);
  }, [state.finished, state.answers]);

  // Evento GA4 al finalizar una sola vez por intento
  React.useEffect(() => {
    if (!diagnostico || finTrackedRef.current) return;
    finTrackedRef.current = true;
    const excel = diagnostico.areas.find((a) => a.area === "excel")?.porcentaje ?? 0;
    const sql = diagnostico.areas.find((a) => a.area === "sql")?.porcentaje ?? 0;
    const powerBi =
      diagnostico.areas.find((a) => a.area === "power_bi")?.porcentaje ?? 0;
    trackEvent("prueba_tecnica_fin", {
      puntaje_total: diagnostico.porcentajeTotal,
      excel,
      sql,
      power_bi: powerBi,
      nivel: diagnostico.nivel.id,
      curso_recomendado: diagnostico.cursoRecomendado.slug,
    });
  }, [diagnostico]);

  const cuotas = textoCuotas("cl");
  const currentQuestion = PREGUNTAS_PRUEBA_TECNICA[state.currentIndex];
  const answeredCount = PREGUNTAS_PRUEBA_TECNICA.filter(
    (p) => Boolean(state.answers[p.id])
  ).length;
  const currentAnswer = currentQuestion ? state.answers[currentQuestion.id] : undefined;

  const handleStart = () => {
    finTrackedRef.current = false;
    setState((prev) => ({ ...prev, started: true, finished: false }));
    setAnnouncement("Prueba iniciada. Pregunta 1 de 15.");
    trackEvent("prueba_tecnica_inicio", { page_path: PAGE_PATH });
  };

  const handleSelectOption = (questionId: string, optionId: OpcionId) => {
    setState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: optionId },
    }));
  };

  const handleGoTo = (nextIndex: number) => {
    const clamped = Math.min(TOTAL_PREGUNTAS - 1, Math.max(0, nextIndex));
    setState((prev) => ({ ...prev, currentIndex: clamped }));
    setAnnouncement(`Pregunta ${clamped + 1} de ${TOTAL_PREGUNTAS}.`);
  };

  const handleFinish = () => {
    finTrackedRef.current = false;
    setState((prev) => ({ ...prev, finished: true }));
    setAnnouncement("Prueba finalizada. Diagnóstico disponible.");
  };

  const handleRestart = () => {
    finTrackedRef.current = false;
    setTimerPaused(false);
    setEmailStatus("idle");
    setEmailError("");
    setState({ ...ESTADO_INICIAL, started: true });
    setAnnouncement("Prueba reiniciada. Pregunta 1 de 15.");
    trackEvent("prueba_tecnica_inicio", { page_path: PAGE_PATH });
  };

  const handleCopySummary = async () => {
    if (!diagnostico) return;
    const lines = [
      `Prueba técnica de Analista de Datos — ProgramBI`,
      `Puntaje total: ${diagnostico.aciertosTotal}/${diagnostico.totalPreguntas} (${diagnostico.porcentajeTotal}%)`,
      `Nivel estimado: ${diagnostico.nivel.label}`,
      ...diagnostico.areas.map(
        (a) => `- ${a.label}: ${a.aciertos}/${a.total} (${a.porcentaje}%)`
      ),
      `Curso recomendado: ${diagnostico.cursoRecomendado.nombre} (https://www.programbi.com${diagnostico.cursoRecomendado.href})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!diagnostico || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await descargarPlanEstudioPdf(diagnostico);
      trackEvent("herramienta_descargar", {
        herramienta: "prueba-tecnica-datos",
        formato: "pdf",
        nivel: diagnostico.nivel.id,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnostico) return;
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Ingresa un correo válido.");
      setEmailStatus("error");
      return;
    }
    setEmailStatus("loading");
    setEmailError("");
    try {
      const res = await fetch("/api/leads-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          pais: "cl",
          recurso: RECURSO_PRUEBA_TECNICA_DATOS,
          ...captureAndReadAttribution(),
          _website: honeypot,
          _t: mountedAt,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setEmailError(
          data.error || "No pudimos registrar tu correo. Intenta nuevamente."
        );
        setEmailStatus("error");
        return;
      }
      setEmailStatus("ok");
      trackGenerateLead({
        method: "form",
        form_name: "prueba_tecnica_plan",
        lead_type: "datos_lead",
        lead_source: RECURSO_PRUEBA_TECNICA_DATOS,
        resource: RECURSO_PRUEBA_TECNICA_DATOS,
        course_slug: diagnostico.cursoRecomendado.slug,
        page_path: PAGE_PATH,
      });
    } catch {
      setEmailError("Error de conexión. Intenta nuevamente.");
      setEmailStatus("error");
    }
  };

  const trackCta = (destino: string, tipo: string) => {
    trackEvent("click_cta_herramienta", {
      origen: PAGE_PATH,
      destino,
      tipo,
    });
  };

  // Estado previo a hidratación: skeleton compacto para evitar CLS
  if (!hydrated) {
    return (
      <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="h-5 w-44 animate-pulse rounded bg-slate-200/70" />
        <div className="mt-4 h-12 w-full animate-pulse rounded-xl bg-slate-200/60" />
        <div className="mt-3 h-10 w-40 animate-pulse rounded-lg bg-slate-200/70" />
      </div>
    );
  }

  // ── 1. Pantalla inicial mínima arriba del pliegue ──────────────────────
  if (!state.started) {
    return (
      <section
        aria-label="Inicio de la prueba técnica"
        className="rounded-2xl border border-line bg-paper p-6 sm:p-8"
      >
        <div className="sr-only" aria-live="polite">
          {announcement}
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
              <Badge variant="outline" className="font-mono tabular-nums">
                15 casos prácticos
              </Badge>
              <Badge variant="outline" className="tabular-nums">
                10–15 min
              </Badge>
              <Badge variant="outline">Sin registro</Badge>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink sm:text-[15px]">
              Resuelve 5 casos de <strong>Excel</strong>, 5 de <strong>SQL</strong> y 5 de{" "}
              <strong>Power BI / DAX</strong> con tablas y fórmulas reales. Al terminar obtienes tu
              puntaje por área, fortalezas y brechas concretas, y una ruta de estudio descargable en
              PDF.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-line pt-5 sm:grid-cols-3">
              {(["excel", "sql", "power_bi"] as AreaId[]).map((areaId) => {
                const meta = AREAS_META[areaId];
                return (
                  <div key={areaId} className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{meta.label}</span>
                      <span className="ml-auto font-mono text-xs font-normal text-faint tabular-nums">
                        5 casos
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-mute">
                      {meta.descripcion}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 lg:items-end">
            <Button size="lg" onClick={handleStart} className="min-w-[190px] cursor-pointer">
              Comenzar prueba
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            <p className="text-xs text-faint">
              Tu avance se guarda en este navegador.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // ── 2. Pantalla de pregunta ────────────────────────────────────────────
  if (!state.finished && currentQuestion) {
    const progressPct = Math.round(
      ((state.currentIndex + 1) / TOTAL_PREGUNTAS) * 100
    );
    const isLast = state.currentIndex === TOTAL_PREGUNTAS - 1;

    const handleOptionKeyDown = (
      e: React.KeyboardEvent<HTMLButtonElement>,
      idx: number
    ) => {
      const opts = currentQuestion.opciones;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const next = opts[(idx + 1) % opts.length];
        handleSelectOption(currentQuestion.id, next.id);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = opts[(idx - 1 + opts.length) % opts.length];
        handleSelectOption(currentQuestion.id, prev.id);
      }
    };

    return (
      <section
        aria-label={`Pregunta ${state.currentIndex + 1} de ${TOTAL_PREGUNTAS}`}
        className="rounded-2xl border border-line bg-paper p-5 sm:p-8"
      >
        <div className="sr-only" aria-live="polite">
          {announcement}
        </div>

        {/* Barra superior de progreso y cronómetro opcional */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-ink tabular-nums">
              Pregunta {state.currentIndex + 1} de {TOTAL_PREGUNTAS}
            </span>
            <AreaBadge area={currentQuestion.area} />
            <Badge variant="outline" className="text-[11px]">
              {DIFICULTAD_LABEL[currentQuestion.dificultad]}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs text-mute">
            <span className="hidden font-mono tabular-nums sm:inline">
              {answeredCount}/{TOTAL_PREGUNTAS} respondidas
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-xs text-ink tabular-nums">
              <Clock className="size-3.5 text-mute" aria-hidden="true" />
              <span>{formatTimer(state.elapsedSeconds)}</span>
              <button
                type="button"
                onClick={() => setTimerPaused((p) => !p)}
                aria-label={timerPaused ? "Reanudar cronómetro" : "Pausar cronómetro"}
                className="ml-0.5 cursor-pointer text-mute hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {timerPaused ? (
                  <Play className="size-3" aria-hidden="true" />
                ) : (
                  <Pause className="size-3" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <Progress
          value={progressPct}
          aria-label={`Avance: ${progressPct}%`}
          className="mt-4 h-1.5"
        />

        {/* Cuerpo del caso con transición breve */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className="mt-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-semibold leading-snug tracking-tight text-ink sm:text-xl">
                {currentQuestion.titulo}
              </h2>
              <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-mute">
                {currentQuestion.contexto}
              </p>
            </div>

            {/* Tablas de apoyo */}
            {currentQuestion.tablas && currentQuestion.tablas.length > 0 ? (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  currentQuestion.tablas.length > 1 ? "md:grid-cols-2" : ""
                }`}
              >
                {currentQuestion.tablas.map((tbl, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-line bg-canvas"
                  >
                    {tbl.titulo ? (
                      <div className="border-b border-line bg-paper px-3.5 py-2 font-mono text-[11px] font-medium text-mute">
                        {tbl.titulo}
                      </div>
                    ) : null}
                    <Table>
                      <TableHeader>
                        <TableRow className="border-line hover:bg-transparent">
                          {tbl.columnas.map((col) => (
                            <TableHead
                              key={col}
                              className="h-8 px-3 font-mono text-[11px] font-semibold text-ink"
                            >
                              {col}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tbl.filas.map((fila, rIdx) => (
                          <TableRow key={rIdx} className="border-line">
                            {fila.map((celda, cIdx) => (
                              <TableCell
                                key={cIdx}
                                className="px-3 py-1.5 font-mono text-xs text-ink tabular-nums"
                              >
                                {celda === null ? (
                                  <span className="italic text-faint">NULL</span>
                                ) : (
                                  String(celda)
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Bloque de código / fórmula */}
            {currentQuestion.codigo ? (
              <CodeBlock
                lenguaje={currentQuestion.codigo.lenguaje}
                contenido={currentQuestion.codigo.contenido}
              />
            ) : null}

            {/* Enunciado y alternativas */}
            <fieldset className="space-y-3 pt-1">
              <legend className="text-sm font-semibold text-ink sm:text-[15px]">
                {currentQuestion.pregunta}
              </legend>

              <div
                role="radiogroup"
                aria-label={currentQuestion.pregunta}
                className="grid grid-cols-1 gap-2.5 pt-1"
              >
                {currentQuestion.opciones.map((opt, idx) => {
                  const selected = currentAnswer === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                      onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        selected
                          ? "border-ink bg-canvas text-ink"
                          : "border-line bg-paper text-ink hover:border-ink/35"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold uppercase ${
                          selected
                            ? "border-ink bg-ink text-paper"
                            : "border-line text-mute"
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          opt.codigo ? "font-mono text-[13px]" : ""
                        }`}
                      >
                        {opt.texto}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </motion.div>
        </AnimatePresence>

        {/* Controles de navegación */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <Button
            variant="outline"
            onClick={() => handleGoTo(state.currentIndex - 1)}
            disabled={state.currentIndex === 0}
            className="cursor-pointer"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Anterior
          </Button>

          {/* Navegación rápida por puntos numerados */}
          <div
            className="hidden items-center gap-1 md:flex"
            aria-label="Ir a una pregunta"
          >
            {PREGUNTAS_PRUEBA_TECNICA.map((p, idx) => {
              const isCurrent = idx === state.currentIndex;
              const isDone = Boolean(state.answers[p.id]);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleGoTo(idx)}
                  aria-label={`Pregunta ${idx + 1}${isDone ? " (respondida)" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`size-6 cursor-pointer rounded-md border font-mono text-[11px] tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isCurrent
                      ? "border-ink bg-ink font-semibold text-paper"
                      : isDone
                        ? "border-ink/25 bg-canvas text-ink"
                        : "border-line bg-paper text-faint hover:border-ink/30"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {isLast ? (
            <Button onClick={handleFinish} className="cursor-pointer">
              Ver diagnóstico
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              onClick={() => handleGoTo(state.currentIndex + 1)}
              className="cursor-pointer"
            >
              Siguiente
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {isLast && answeredCount < TOTAL_PREGUNTAS ? (
          <p className="mt-3 text-right text-xs text-mute">
            Te faltan{" "}
            <span className="font-mono font-semibold text-ink tabular-nums">
              {TOTAL_PREGUNTAS - answeredCount}
            </span>{" "}
            preguntas por responder. Puedes completarlas o ver tu diagnóstico ahora.
          </p>
        ) : null}
      </section>
    );
  }

  // ── 3. Pantalla de resultado y diagnóstico ─────────────────────────────
  if (!diagnostico) return null;

  const chartData = diagnostico.areas.map((a) => ({
    area: a.shortLabel,
    areaKey: a.area,
    porcentaje: a.porcentaje,
    aciertos: a.aciertos,
    total: a.total,
    color: a.color,
  }));

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.22 }}
      className="space-y-6"
    >
      <div className="sr-only" aria-live="polite">
        {announcement || `Diagnóstico listo: ${diagnostico.porcentajeTotal}% total, nivel ${diagnostico.nivel.label}.`}
      </div>

      {/* Cabecera de resultado */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Diagnóstico completado</Badge>
              <span className="font-mono text-xs text-mute tabular-nums">
                Tiempo: {formatTimer(state.elapsedSeconds)}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-4xl font-bold tracking-tight text-ink tabular-nums sm:text-5xl">
                {diagnostico.porcentajeTotal}%
              </span>
              <span className="font-mono text-sm text-mute tabular-nums">
                ({diagnostico.aciertosTotal} de {diagnostico.totalPreguntas} aciertos)
              </span>
            </div>
            <p className="mt-3 text-base font-semibold text-ink">
              Nivel estimado: {diagnostico.nivel.label}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-mute">
              {diagnostico.nivel.resumen}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopySummary}
              className="cursor-pointer"
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {copied ? "Copiado" : "Copiar resultado"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="cursor-pointer"
            >
              <Download className="size-4" aria-hidden="true" />
              {downloadingPdf ? "Generando PDF..." : "Descargar PDF"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRestart}
              className="cursor-pointer"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Repetir prueba
            </Button>
          </div>
        </div>

        {/* Puntajes por área */}
        <div className="mt-7 grid grid-cols-1 gap-4 border-t border-line pt-6 md:grid-cols-3">
          {diagnostico.areas.map((a) => (
            <div key={a.area} className="rounded-xl border border-line bg-canvas p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: a.color }}
                  />
                  {a.label}
                </span>
                <span className="font-mono text-xs text-mute tabular-nums">
                  {a.aciertos}/{a.total}
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {a.porcentaje}%
              </p>
              <Progress
                value={a.porcentaje}
                aria-label={`${a.label}: ${a.porcentaje}%`}
                className="mt-2.5 h-1.5"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Visualización comparativa + tabla accesible + curso recomendado */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-line bg-paper p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Comparativa por área
              </h2>
              <p className="text-xs text-mute">
                Porcentaje de casos resueltos correctamente en cada herramienta.
              </p>
            </div>
            <ToggleGroup
              type="single"
              value={chartView}
              onValueChange={(v) => {
                if (v === "radar" || v === "barras") setChartView(v);
              }}
              aria-label="Tipo de gráfico"
            >
              <ToggleGroupItem value="radar">Radar</ToggleGroupItem>
              <ToggleGroupItem value="barras">Barras</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ChartContainer config={CHART_CONFIG} className="h-full w-full">
              {chartView === "radar" ? (
                <RadarChart data={chartData} outerRadius="72%">
                  <PolarGrid stroke="#cbd5e1" />
                  <PolarAngleAxis
                    dataKey="area"
                    tick={{ fill: "#334155", fontSize: 12 }}
                  />
                  <PolarRadiusAxis
                    domain={[0, 100]}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Radar
                    name="Puntaje"
                    dataKey="porcentaje"
                    stroke="#0b63c5"
                    fill="#0b63c5"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent formatter={(val) => `${val}%`} />
                    }
                  />
                </RadarChart>
              ) : (
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 8, right: 24, bottom: 8, left: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="area"
                    width={72}
                    tick={{ fill: "#334155", fontSize: 12 }}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent formatter={(val) => `${val}%`} />
                    }
                  />
                  <Bar dataKey="porcentaje" radius={[0, 6, 6, 0]} barSize={28}>
                    {chartData.map((entry) => (
                      <Cell key={entry.areaKey} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ChartContainer>
          </div>

          {/* Tabla equivalente accesible */}
          <div className="mt-4 overflow-hidden rounded-xl border border-line">
            <Table>
              <caption className="sr-only">
                Resumen numérico de puntajes por área en la prueba técnica
              </caption>
              <TableHeader>
                <TableRow className="border-line">
                  <TableHead className="h-9 text-xs">Área</TableHead>
                  <TableHead className="h-9 text-right text-xs">Aciertos</TableHead>
                  <TableHead className="h-9 text-right text-xs">Porcentaje</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {diagnostico.areas.map((a) => (
                  <TableRow key={a.area} className="border-line">
                    <TableCell className="py-2 text-xs font-medium text-ink">
                      {a.label}
                    </TableCell>
                    <TableCell className="py-2 text-right font-mono text-xs tabular-nums">
                      {a.aciertos}/{a.total}
                    </TableCell>
                    <TableCell className="py-2 text-right font-mono text-xs font-semibold tabular-nums">
                      {a.porcentaje}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* Recomendación de curso */}
        <section className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-6 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              Siguiente paso recomendado
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink">
              {diagnostico.cursoRecomendado.nombre}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              {diagnostico.cursoRecomendado.motivo}
            </p>

            <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-mute">
              <li className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-ink" aria-hidden="true" />
                Clases en vivo por Zoom en español con profesor.
              </li>
              {cuotas ? (
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 shrink-0 text-ink" aria-hidden="true" />
                  Puedes pagar en {cuotas}.
                </li>
              ) : null}
              <li className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-ink" aria-hidden="true" />
                Clase gratis disponible antes de inscribirte.
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={diagnostico.cursoRecomendado.href}
              onClick={() => trackCta(diagnostico.cursoRecomendado.href, "temario_curso")}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90"
            >
              <FileText className="size-4" aria-hidden="true" />
              Ver temario y precios
            </Link>
            <WhatsAppCta
              page={PAGE_PATH}
              intent="curso"
              course={diagnostico.cursoRecomendado.nombre}
              courseSlug={diagnostico.cursoRecomendado.slug}
              ctaPosition="prueba_tecnica_resultado"
              customText={`Hola, hice la prueba técnica en ProgramBI (${diagnostico.porcentajeTotal}%, nivel ${diagnostico.nivel.label}) y quiero la clase gratis de ${diagnostico.cursoRecomendado.nombre} [prueba-tecnica-datos]`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-ink no-underline transition-colors hover:border-ink/40"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Pedir clase gratis por WhatsApp
            </WhatsAppCta>
            <Link
              href="/test-nivel"
              onClick={() => trackCta("/test-nivel", "test_nivel_adicional")}
              className="mt-1 text-center text-xs font-medium text-mute underline underline-offset-4 hover:text-ink"
            >
              Ir al test de nivel por herramienta
            </Link>
          </div>
        </section>
      </div>

      {/* Fortalezas y brechas exactas */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Fortalezas y brechas por área
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {diagnostico.areas.map((a) => (
            <div key={a.area} className="space-y-3 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0 first:border-l-0 first:pl-0 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">{a.label}</h3>
                <span className="font-mono text-xs text-mute tabular-nums">
                  {a.porcentaje}%
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">
                  Resuelto ({a.fortalezas.length})
                </p>
                {a.fortalezas.length > 0 ? (
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-mute">
                    {a.fortalezas.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-faint">
                    Sin aciertos en esta área todavía.
                  </p>
                )}
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-800">
                  Por reforzar ({a.brechas.length})
                </p>
                {a.brechas.length > 0 ? (
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-mute">
                    {a.brechas.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <XCircle
                          className="mt-0.5 size-3.5 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-faint">
                    Resolviste los 5 casos sin errores.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Plan de estudio en pantalla + descarga PDF + registro opcional */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              Tu plan de estudio ordenado
            </h2>
            <p className="mt-1 text-sm text-mute">
              Generado según tus aciertos y brechas. Puedes verlo aquí y descargarlo en PDF sin
              dejar tu correo.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="cursor-pointer"
          >
            <Download className="size-4" aria-hidden="true" />
            {downloadingPdf ? "Generando PDF..." : "Descargar plan en PDF"}
          </Button>
        </div>

        <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {diagnostico.planEstudio.map((paso) => (
            <li
              key={paso.areaLabel}
              className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink">
                    Paso {paso.orden} · {paso.areaLabel}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {paso.prioridad}
                  </Badge>
                </div>
                <p className="mt-2.5 text-xs font-medium leading-relaxed text-ink">
                  {paso.foco}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-mute">
                  {paso.acciones.map((acc) => (
                    <li key={acc}>• {acc}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-3 text-xs">
                {paso.enlaces.map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    className="font-medium text-ink underline underline-offset-4 hover:opacity-75"
                  >
                    {lnk.label}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>

        {/* Tarjeta opcional no bloqueante para guardar correo en leads_magnet */}
        <div className="mt-6 rounded-xl border border-line bg-canvas p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Mail className="size-4 text-mute" aria-hidden="true" />
                Guarda tu plan de estudio (opcional)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-mute">
                Deja tu correo si quieres quedar registrado para novedades y nuevos casos prácticos.
                La descarga del PDF está disponible de inmediato arriba.
              </p>
            </div>

            {emailStatus === "ok" ? (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Correo registrado. Ya puedes descargar tu PDF.
              </p>
            ) : (
              <form
                onSubmit={handleEmailSubmit}
                className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-end"
                noValidate
              >
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="pb-pt-website">Website</label>
                  <input
                    id="pb-pt-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="pb-pt-email" className="sr-only">
                    Correo electrónico
                  </Label>
                  <Input
                    id="pb-pt-email"
                    type="email"
                    placeholder="tu@correo.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailStatus === "error") setEmailStatus("idle");
                    }}
                    disabled={emailStatus === "loading"}
                    className="h-10 bg-paper"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={emailStatus === "loading"}
                  className="h-10 shrink-0 cursor-pointer"
                >
                  {emailStatus === "loading" ? "Guardando..." : "Registrarme"}
                </Button>
              </form>
            )}
          </div>
          {emailStatus === "error" && emailError ? (
            <p className="mt-2 text-xs text-red-700" role="alert">
              {emailError}
            </p>
          ) : null}
        </div>
      </section>

      {/* Revisión detallada de las 15 preguntas */}
      <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Revisión de respuestas (15 casos)
        </h2>
        <p className="mt-1 text-sm text-mute">
          Abre cada caso para revisar tu opción, la respuesta correcta y la explicación técnica.
        </p>

        <Accordion className="mt-4">
          {diagnostico.revision.map(({ pregunta, respuestaUsuario, esCorrecta }) => {
            const optUser = pregunta.opciones.find((o) => o.id === respuestaUsuario);
            const optOk = pregunta.opciones.find((o) => o.id === pregunta.correcta);
            return (
              <AccordionItem key={pregunta.id} value={pregunta.id}>
                <AccordionTrigger className="cursor-pointer hover:no-underline">
                  <span className="flex flex-wrap items-center gap-2.5 text-left">
                    {esCorrecta ? (
                      <CheckCircle2
                        className="size-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="size-4 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-mono text-xs text-faint tabular-nums">
                      #{pregunta.numero}
                    </span>
                    <span className="font-medium text-ink">{pregunta.titulo}</span>
                    <span className="text-xs text-faint">
                      · {AREAS_META[pregunta.area].shortLabel}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-2.5 text-xs leading-relaxed text-mute">
                  <p>
                    <strong className="text-ink">Tu respuesta:</strong>{" "}
                    {optUser ? `${optUser.id.toUpperCase()}) ${optUser.texto}` : "Sin responder"}
                  </p>
                  {!esCorrecta && optOk ? (
                    <p>
                      <strong className="text-ink">Respuesta correcta:</strong>{" "}
                      {optOk.id.toUpperCase()}) {optOk.texto}
                    </p>
                  ) : null}
                  <p className="rounded-lg border border-line bg-canvas p-3 text-ink">
                    {pregunta.explicacion}
                  </p>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </section>
    </motion.div>
  );
}
