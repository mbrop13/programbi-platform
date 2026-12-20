"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { trackEvent } from "@/lib/analytics/marketing";
import {
  OBJETIVOS_MATRIZ,
  ROLES_MATRIZ,
  evaluarMatrizDecision,
  type ObjetivoId,
  type RolId,
} from "@/lib/guias/comparativas-decision";

const PAGE_PATH = "/guias/power-bi-vs-excel-vs-sql-por-donde-empezar";

export default function MatrizDecisionHerramientas() {
  const [rol, setRol] = React.useState<RolId>("planillas");
  const [objetivo, setObjetivo] = React.useState<ObjetivoId>("automatizar_reportes");

  const resultado = React.useMemo(
    () => evaluarMatrizDecision(rol, objetivo),
    [rol, objetivo]
  );

  const trackMatriz = (nextRol: RolId, nextObj: ObjetivoId) => {
    const rec = evaluarMatrizDecision(nextRol, nextObj);
    trackEvent("guia_matriz_usar", {
      rol: nextRol,
      objetivo: nextObj,
      recomendacion: rec.codigoClave,
      page_path: PAGE_PATH,
    });
  };

  const handleRolChange = (val: string | string[]) => {
    if (typeof val !== "string" || !val) return;
    const nextRol = val as RolId;
    setRol(nextRol);
    trackMatriz(nextRol, objetivo);
  };

  const handleObjetivoChange = (val: string | string[]) => {
    if (typeof val !== "string" || !val) return;
    const nextObj = val as ObjetivoId;
    setObjetivo(nextObj);
    trackMatriz(rol, nextObj);
  };

  return (
    <section
      aria-labelledby="matriz-decision-heading"
      className="rounded-2xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--g-border)] pb-3.5">
        <div>
          <h2
            id="matriz-decision-heading"
            className="text-base font-bold tracking-tight text-[var(--g-ink)] sm:text-lg"
          >
            Matriz de decisión interactiva
          </h2>
          <p className="mt-0.5 text-xs text-[var(--g-muted)]">
            Elige tu situación actual y tu objetivo para ver en qué orden conviene aprender.
          </p>
        </div>
        <Badge variant="outline" className="text-[11px]">
          Sin registro
        </Badge>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--g-subtle)]">
            1. Tu situación o rol actual
          </p>
          <ToggleGroup
            type="single"
            value={rol}
            onValueChange={handleRolChange}
            aria-label="Selecciona tu situación o rol actual"
            className="mt-2 grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
          >
            {ROLES_MATRIZ.map((item) => (
              <ToggleGroupItem
                key={item.id}
                value={item.id}
                className="h-auto w-full flex-col items-start justify-start rounded-xl border border-[var(--g-border)] px-3 py-2.5 text-left text-xs leading-snug"
              >
                <span className="font-semibold">{item.label}</span>
                <span className="mt-0.5 font-normal opacity-75">{item.detalle}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--g-subtle)]">
            2. Tu objetivo principal
          </p>
          <ToggleGroup
            type="single"
            value={objetivo}
            onValueChange={handleObjetivoChange}
            aria-label="Selecciona tu objetivo principal"
            className="mt-2 grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {OBJETIVOS_MATRIZ.map((item) => (
              <ToggleGroupItem
                key={item.id}
                value={item.id}
                className="h-auto w-full flex-col items-start justify-start rounded-xl border border-[var(--g-border)] px-3 py-2.5 text-left text-xs leading-snug"
              >
                <span className="font-semibold">{item.label}</span>
                <span className="mt-0.5 font-normal opacity-75">{item.detalle}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Resultado recomendado */}
      <div
        aria-live="polite"
        className="mt-5 rounded-xl border border-[var(--g-border)] bg-[var(--g-bg)] p-4 sm:p-5"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--g-subtle)]">
          Orden recomendado para tu perfil
        </p>

        <ol className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {resultado.orden.map((paso, idx) => (
            <li
              key={paso.herramienta}
              className="rounded-lg border border-[var(--g-border)] bg-[var(--g-surface)] p-3"
            >
              <p className="flex items-center gap-2 text-sm font-bold text-[var(--g-ink)]">
                <span className="inline-flex size-5 items-center justify-center rounded-md bg-[var(--g-accent)] font-mono text-[11px] text-[var(--g-accent-ink)] tabular-nums">
                  {idx + 1}
                </span>
                {paso.herramienta}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--g-muted)]">
                {paso.porQue}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-3.5 text-sm leading-relaxed text-[var(--g-ink)]">
          {resultado.resumen}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href={resultado.curso.href}
            onClick={() =>
              trackEvent("click_cta_guia", {
                origen: PAGE_PATH,
                destino: resultado.curso.href,
                tipo: "matriz_curso_recomendado",
              })
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--g-accent)] px-4 text-xs font-semibold text-[var(--g-accent-ink)] no-underline transition-opacity hover:opacity-90"
          >
            <FileText className="size-3.5" aria-hidden="true" />
            Ver temario y precios de {resultado.curso.nombre}
          </Link>
          <Link
            href="/herramientas/prueba-tecnica-datos"
            onClick={() =>
              trackEvent("click_cta_guia", {
                origen: PAGE_PATH,
                destino: "/herramientas/prueba-tecnica-datos",
                tipo: "matriz_prueba_tecnica",
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] px-4 text-xs font-semibold text-[var(--g-ink)] no-underline transition-colors hover:bg-[var(--g-wash)]"
          >
            Probar mi nivel actual
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
