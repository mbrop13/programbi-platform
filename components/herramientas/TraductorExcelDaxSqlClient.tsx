"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Copy,
  Eraser,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  DAX_EXAMPLES,
  formatDax,
  type DaxToken,
} from "@/lib/herramientas/dax-formateador";
import {
  EXCEL_QUICK_EXAMPLES,
  translateExcelFormula,
  type ArgSeparatorOption,
  type DecimalSeparatorOption,
  type FormulaToken,
  type TranslationDirection,
} from "@/lib/herramientas/excel-traductor";
import {
  SQL_DIALECTS,
  SQL_EXAMPLES,
  formatSqlClient,
  tokenizeSql,
  type SqlDialect,
  type SqlToken,
} from "@/lib/herramientas/sql-formateador";

type ActiveTab = "excel" | "dax" | "sql";

const PAGE_PATH = "/herramientas/traductor-excel-dax-sql";
const HERRAMIENTA_ID = "traductor-excel";

function renderExcelTokens(tokens: FormulaToken[]) {
  return tokens.map((tk, i) => {
    switch (tk.kind) {
      case "function":
      case "boolean":
        return (
          <span key={i} className="font-semibold text-blue-700">
            {tk.value}
          </span>
        );
      case "string":
        return (
          <span key={i} className="text-emerald-700">
            {tk.value}
          </span>
        );
      case "sheet":
      case "bracket":
      case "ref":
        return (
          <span key={i} className="text-ink">
            {tk.value}
          </span>
        );
      case "number":
        return (
          <span key={i} className="text-amber-700">
            {tk.value}
          </span>
        );
      case "arg_sep":
        return (
          <span key={i} className="font-semibold text-rose-700">
            {tk.value}
          </span>
        );
      default:
        return <span key={i}>{tk.value}</span>;
    }
  });
}

function renderDaxTokens(tokens: DaxToken[]) {
  return tokens.map((tk, i) => {
    switch (tk.kind) {
      case "keyword":
      case "function":
        return (
          <span key={i} className="font-semibold text-blue-700">
            {tk.value}
          </span>
        );
      case "string":
        return (
          <span key={i} className="text-emerald-700">
            {tk.value}
          </span>
        );
      case "comment":
        return (
          <span key={i} className="italic text-faint">
            {tk.value}
          </span>
        );
      case "number":
        return (
          <span key={i} className="text-amber-700">
            {tk.value}
          </span>
        );
      case "table":
      case "column":
        return (
          <span key={i} className="text-slate-800">
            {tk.value}
          </span>
        );
      default:
        return <span key={i}>{tk.value}</span>;
    }
  });
}

function renderSqlTokens(tokens: SqlToken[]) {
  return tokens.map((tk, i) => {
    switch (tk.kind) {
      case "keyword":
        return (
          <span key={i} className="font-semibold text-blue-700">
            {tk.value}
          </span>
        );
      case "string":
        return (
          <span key={i} className="text-emerald-700">
            {tk.value}
          </span>
        );
      case "comment":
        return (
          <span key={i} className="italic text-faint">
            {tk.value}
          </span>
        );
      case "number":
        return (
          <span key={i} className="text-amber-700">
            {tk.value}
          </span>
        );
      default:
        return <span key={i}>{tk.value}</span>;
    }
  });
}

export function TraductorExcelDaxSqlClient() {
  const prefersReduced = useReducedMotion();
  const [tab, setTab] = useState<ActiveTab>("excel");

  // Estado Excel ES ↔ EN
  const [excelInput, setExcelInput] = useState<string>(EXCEL_QUICK_EXAMPLES[0]!);
  const [direction, setDirection] = useState<TranslationDirection>("auto");
  const [argSep, setArgSep] = useState<ArgSeparatorOption>("auto");
  const [decSep, setDecSep] = useState<DecimalSeparatorOption>("auto");

  // Estado DAX
  const [daxInput, setDaxInput] = useState<string>(DAX_EXAMPLES[0]!.code);
  const [daxWidth, setDaxWidth] = useState<number>(80);
  const [daxCase, setDaxCase] = useState<"upper" | "lower">("upper");

  // Estado SQL
  const [sqlInput, setSqlInput] = useState<string>(SQL_EXAMPLES[0]!.code);
  const [sqlDialect, setSqlDialect] = useState<SqlDialect>("tsql");
  const [sqlCase, setSqlCase] = useState<"upper" | "lower">("upper");
  const [sqlIndent, setSqlIndent] = useState<2 | 4>(4);
  const [sqlResult, setSqlResult] = useState<{ output: string; error: string | null }>({
    output: SQL_EXAMPLES[0]!.code,
    error: null,
  });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const usedTabsRef = useRef<Set<string>>(new Set());

  // GA4: view inicial + leer hash (#dax / #sql)
  useEffect(() => {
    trackEvent("herramienta_view", {
      herramienta: HERRAMIENTA_ID,
      page_path: PAGE_PATH,
    });
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (hash === "dax" || hash === "sql") {
      const id = window.requestAnimationFrame(() => setTab(hash));
      return () => window.cancelAnimationFrame(id);
    }
  }, []);

  const excelResult = useMemo(
    () =>
      translateExcelFormula(excelInput, {
        direction,
        argSeparator: argSep,
        decimalSeparator: decSep,
      }),
    [excelInput, direction, argSep, decSep]
  );

  const daxResult = useMemo(
    () => formatDax(daxInput, { maxLineLength: daxWidth, functionCase: daxCase }),
    [daxInput, daxWidth, daxCase]
  );

  // Formateo SQL diferido (carga sql-formatter solo cuando se usa)
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void formatSqlClient(sqlInput, {
        language: sqlDialect,
        keywordCase: sqlCase,
        tabWidth: sqlIndent,
      }).then((res) => {
        if (active) setSqlResult(res);
      });
    }, 120);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [sqlInput, sqlDialect, sqlCase, sqlIndent]);

  const sqlTokens = useMemo(() => tokenizeSql(sqlResult.output), [sqlResult.output]);

  const markUsed = (pestana: ActiveTab, extra: Record<string, string>) => {
    const key = `${pestana}`;
    if (usedTabsRef.current.has(key)) return;
    usedTabsRef.current.add(key);
    trackEvent("herramienta_usar", {
      herramienta: HERRAMIENTA_ID,
      pestana,
      ...extra,
    });
  };

  const handleTabChange = (nextVal: unknown) => {
    const next = String(nextVal) as ActiveTab;
    if (next !== "excel" && next !== "dax" && next !== "sql") return;
    setTab(next);
    window.history.replaceState(null, "", next === "excel" ? PAGE_PATH : `${PAGE_PATH}#${next}`);
    trackEvent("herramienta_tab", {
      herramienta: HERRAMIENTA_ID,
      pestana: next,
    });
  };

  const handleCopy = async (key: ActiveTab, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
      trackEvent("herramienta_copiar", {
        herramienta: HERRAMIENTA_ID,
        pestana: key,
      });
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard
    }
  };

  const handleSwapExcel = () => {
    if (!excelResult.output.trim()) return;
    const nextDir: TranslationDirection =
      excelResult.detectedDirection === "es-en" ? "en-es" : "es-en";
    setExcelInput(excelResult.output);
    setDirection(nextDir);
    markUsed("excel", { direccion: nextDir });
  };

  return (
    <section aria-label="Traductor de Excel y formateador de DAX y SQL" className="w-full">
      <Tabs value={tab} onValueChange={handleTabChange} className="w-full gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-10 rounded-lg border border-line bg-wash p-1">
            <TabsTrigger
              value="excel"
              className="rounded-md px-3.5 text-sm font-medium data-active:bg-paper data-active:text-ink data-active:shadow-xs"
            >
              Excel ES ↔ EN
            </TabsTrigger>
            <TabsTrigger
              value="dax"
              className="rounded-md px-3.5 text-sm font-medium data-active:bg-paper data-active:text-ink data-active:shadow-xs"
            >
              Formatear DAX
            </TabsTrigger>
            <TabsTrigger
              value="sql"
              className="rounded-md px-3.5 text-sm font-medium data-active:bg-paper data-active:text-ink data-active:shadow-xs"
            >
              Formatear SQL
            </TabsTrigger>
          </TabsList>

          <span className="text-xs text-faint">
            100% en tu navegador · Sin enviar tus fórmulas a ningún servidor
          </span>
        </div>

        {/* PESTANA 1: EXCEL ES ↔ EN */}
        <TabsContent value="excel">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-xl border border-line bg-paper p-4 sm:p-6"
          >
            {/* Controles superiores */}
            <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Dirección de traducción"
                className="inline-flex flex-wrap rounded-lg border border-line bg-canvas p-0.5"
              >
                {(
                  [
                    { value: "auto", label: "Detectar" },
                    { value: "es-en", label: "Español → Inglés" },
                    { value: "en-es", label: "Inglés → Español" },
                  ] as const
                ).map((opt) => {
                  const active = direction === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setDirection(opt.value);
                        markUsed("excel", { direccion: opt.value });
                      }}
                      className={
                        active
                          ? "cursor-pointer rounded-md bg-paper px-3 py-1.5 text-xs font-semibold text-ink shadow-xs"
                          : "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium text-mute hover:text-ink"
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-faint">Argumentos</span>
                  <Select
                    value={argSep}
                    onValueChange={(v) => setArgSep(v as ArgSeparatorOption)}
                  >
                    <SelectTrigger
                      size="sm"
                      aria-label="Separador de argumentos"
                      className="h-8 w-[124px] rounded-lg border-line-strong bg-canvas text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Automático</SelectItem>
                      <SelectItem value=";">Punto y coma (;)</SelectItem>
                      <SelectItem value=",">Coma (,)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-faint">Decimales</span>
                  <Select
                    value={decSep}
                    onValueChange={(v) => setDecSep(v as DecimalSeparatorOption)}
                  >
                    <SelectTrigger
                      size="sm"
                      aria-label="Separador decimal"
                      className="h-8 w-[120px] rounded-lg border-line-strong bg-canvas text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Automático</SelectItem>
                      <SelectItem value=",">Coma (,)</SelectItem>
                      <SelectItem value=".">Punto (.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Dos paneles: Entrada y Resultado */}
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="excel-formula-input"
                    className="text-xs font-semibold text-ink"
                  >
                    Fórmula de entrada
                  </label>
                  <button
                    type="button"
                    onClick={() => setExcelInput("")}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-faint hover:text-ink"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Limpiar
                  </button>
                </div>
                <Textarea
                  id="excel-formula-input"
                  value={excelInput}
                  onChange={(e) => {
                    setExcelInput(e.target.value);
                    markUsed("excel", { direccion: direction });
                  }}
                  placeholder='=SI.ERROR(BUSCARV(A2;Productos!A:D;3;FALSO)*C2;0)'
                  className="min-h-[150px] resize-y rounded-lg border-line-strong bg-canvas p-3.5 font-mono text-sm leading-relaxed text-ink"
                  spellCheck={false}
                />
              </div>

              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Resultado ({excelResult.detectedDirection === "es-en" ? "Inglés" : "Español"})
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleSwapExcel}
                      className="h-7 rounded-md border-line-strong px-2.5 text-xs"
                    >
                      <ArrowLeftRight className="mr-1 h-3 w-3" aria-hidden="true" />
                      Intercambiar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleCopy("excel", excelResult.output)}
                      className="h-7 rounded-md px-2.5 text-xs"
                    >
                      {copiedKey === "excel" ? (
                        <>
                          <Check className="mr-1 h-3 w-3" aria-hidden="true" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1 h-3 w-3" aria-hidden="true" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <pre
                  aria-live="polite"
                  className="min-h-[150px] overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-line bg-wash/60 p-3.5 font-mono text-sm leading-relaxed text-ink"
                >
                  {excelResult.output ? (
                    renderExcelTokens(excelResult.tokens)
                  ) : (
                    <span className="text-faint">Aquí aparecerá la fórmula traducida.</span>
                  )}
                </pre>
              </div>
            </div>

            {/* Ejemplos rápidos */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-faint">Ejemplos:</span>
              {EXCEL_QUICK_EXAMPLES.map((ex, idx) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setExcelInput(ex);
                    setDirection("auto");
                    markUsed("excel", { direccion: "auto" });
                  }}
                  className="max-w-[260px] cursor-pointer truncate rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-mute transition-colors hover:border-line-strong hover:text-ink"
                  title={ex}
                >
                  #{idx + 1} {ex.replace(/^=/, "")}
                </button>
              ))}
            </div>

            {/* Detalle de funciones traducidas y avisos */}
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              {excelResult.translatedPairs.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-faint">Traducidas:</span>
                  {excelResult.translatedPairs.map((p) => (
                    <a
                      key={p.id}
                      href={`#fn-${p.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink no-underline hover:border-ink/40"
                    >
                      <span>{p.from}</span>
                      <span className="text-faint">→</span>
                      <span className="font-semibold text-blue-700">{p.to}</span>
                    </a>
                  ))}
                </div>
              ) : null}

              {excelResult.unrecognizedFunctions.length > 0 ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    No reconocí:{" "}
                    <code className="font-mono font-semibold">
                      {excelResult.unrecognizedFunctions.join(", ")}
                    </code>
                    . Las dejé tal como estaban para no alterar tu fórmula.
                  </span>
                </div>
              ) : null}

              <p className="flex items-start gap-1.5 text-xs text-faint">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  En Excel el separador de argumentos depende de la configuración regional del
                  sistema. Esta herramienta ajusta la fórmula, pero si Excel muestra un error de
                  sintaxis revisa tu separador de lista regional.
                </span>
              </p>
            </div>
          </motion.div>
        </TabsContent>

        {/* PESTANA 2: FORMATEAR DAX */}
        <TabsContent value="dax">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-xl border border-line bg-paper p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {DAX_EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setDaxInput(ex.code);
                      markUsed("dax", { dialecto: "dax" });
                    }}
                    className="cursor-pointer rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-mute hover:border-line-strong hover:text-ink"
                  >
                    Ejemplo: {ex.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Select
                  value={daxCase}
                  onValueChange={(v) => setDaxCase(v as "upper" | "lower")}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Mayúsculas en funciones DAX"
                    className="h-8 w-[140px] rounded-lg border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upper">FUNCIONES</SelectItem>
                    <SelectItem value="lower">funciones</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={String(daxWidth)}
                  onValueChange={(v) => setDaxWidth(Number(v))}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Ancho preferido de línea"
                    className="h-8 w-[112px] rounded-lg border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="60">60 chars</SelectItem>
                    <SelectItem value="80">80 chars</SelectItem>
                    <SelectItem value="100">100 chars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="dax-input" className="text-xs font-semibold text-ink">
                    Código DAX sin formato
                  </label>
                  <button
                    type="button"
                    onClick={() => setDaxInput("")}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-faint hover:text-ink"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Limpiar
                  </button>
                </div>
                <Textarea
                  id="dax-input"
                  value={daxInput}
                  onChange={(e) => {
                    setDaxInput(e.target.value);
                    markUsed("dax", { dialecto: "dax" });
                  }}
                  className="min-h-[200px] resize-y rounded-lg border-line-strong bg-canvas p-3.5 font-mono text-sm leading-relaxed text-ink"
                  spellCheck={false}
                />
              </div>

              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">DAX formateado</span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleCopy("dax", daxResult.output)}
                    className="h-7 rounded-md px-2.5 text-xs"
                  >
                    {copiedKey === "dax" ? (
                      <>
                        <Check className="mr-1 h-3 w-3" aria-hidden="true" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 h-3 w-3" aria-hidden="true" />
                        Copiar
                      </>
                    )}
                  </Button>
                </div>
                <pre
                  aria-live="polite"
                  className="min-h-[200px] overflow-x-auto rounded-lg border border-line bg-wash/60 p-3.5 font-mono text-sm leading-relaxed text-ink"
                >
                  {daxResult.output ? (
                    renderDaxTokens(daxResult.tokens)
                  ) : (
                    <span className="text-faint">Pega una medida DAX para formatearla.</span>
                  )}
                </pre>
              </div>
            </div>

            {daxResult.diagnostics.length > 0 ? (
              <ul className="mt-4 space-y-1.5 border-t border-line pt-4">
                {daxResult.diagnostics.map((d, i) => (
                  <li
                    key={i}
                    className={
                      d.nivel === "error"
                        ? "flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
                        : "flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                    }
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{d.mensaje}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </motion.div>
        </TabsContent>

        {/* PESTANA 3: FORMATEAR SQL */}
        <TabsContent value="sql">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-xl border border-line bg-paper p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {SQL_EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setSqlInput(ex.code);
                      markUsed("sql", { dialecto: sqlDialect });
                    }}
                    className="cursor-pointer rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-mute hover:border-line-strong hover:text-ink"
                  >
                    Ejemplo: {ex.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Select
                  value={sqlDialect}
                  onValueChange={(v) => {
                    const next = v as SqlDialect;
                    setSqlDialect(next);
                    markUsed("sql", { dialecto: next });
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Dialecto SQL"
                    className="h-8 w-[170px] rounded-lg border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SQL_DIALECTS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={sqlCase}
                  onValueChange={(v) => setSqlCase(v as "upper" | "lower")}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Mayúsculas en palabras clave SQL"
                    className="h-8 w-[124px] rounded-lg border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upper">SELECT</SelectItem>
                    <SelectItem value="lower">select</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={String(sqlIndent)}
                  onValueChange={(v) => setSqlIndent(Number(v) === 2 ? 2 : 4)}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Indentación SQL"
                    className="h-8 w-[108px] rounded-lg border-line-strong bg-canvas text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 espacios</SelectItem>
                    <SelectItem value="4">4 espacios</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="sql-input" className="text-xs font-semibold text-ink">
                    Consulta SQL de entrada
                  </label>
                  <button
                    type="button"
                    onClick={() => setSqlInput("")}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-faint hover:text-ink"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Limpiar
                  </button>
                </div>
                <Textarea
                  id="sql-input"
                  value={sqlInput}
                  onChange={(e) => {
                    setSqlInput(e.target.value);
                    markUsed("sql", { dialecto: sqlDialect });
                  }}
                  className="min-h-[220px] resize-y rounded-lg border-line-strong bg-canvas p-3.5 font-mono text-sm leading-relaxed text-ink"
                  spellCheck={false}
                />
              </div>

              <div className="flex flex-col">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">SQL formateado</span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleCopy("sql", sqlResult.output)}
                    className="h-7 rounded-md px-2.5 text-xs"
                  >
                    {copiedKey === "sql" ? (
                      <>
                        <Check className="mr-1 h-3 w-3" aria-hidden="true" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 h-3 w-3" aria-hidden="true" />
                        Copiar
                      </>
                    )}
                  </Button>
                </div>
                <pre
                  aria-live="polite"
                  className="min-h-[220px] overflow-x-auto rounded-lg border border-line bg-wash/60 p-3.5 font-mono text-sm leading-relaxed text-ink"
                >
                  {sqlResult.output ? (
                    renderSqlTokens(sqlTokens)
                  ) : (
                    <span className="text-faint">Pega una consulta SQL para ordenarla.</span>
                  )}
                </pre>
              </div>
            </div>

            {sqlResult.error ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{sqlResult.error}</span>
              </div>
            ) : null}
          </motion.div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
