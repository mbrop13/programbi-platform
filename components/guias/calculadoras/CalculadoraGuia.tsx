"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { trackCalculatorResult } from "@/lib/analytics/marketing";
import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";
import {
  calcularBoletaHonorariosCl,
  type AnioBoletaHonorariosCl,
  type ModoBoletaHonorariosCl,
} from "@/lib/calculadoras/boleta-honorarios-cl";
import {
  CalcAlquilerAr,
  CalcF29IvaCl,
  CalcFiniquitoMx,
  CalcGratificacionPe,
  CalcLiquidacionPe,
  CalcNominaCo,
  CalcPrimaCo,
  CalcReajusteSueldoCl,
  CalcRentaQuintaPe,
  CalcSueldoUy,
  CalcVacacionesCo,
} from "./CalculadorasFase2";
import type { CalculadoraId, CursoGuiaSlug, PaisGuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

const CLP = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

const CAMPO =
  "h-12 w-full rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] px-3.5 text-base text-[var(--g-ink)] tabular-nums outline-none transition-colors focus:border-[var(--g-accent)] focus:ring-2 focus:ring-[var(--g-accent)]/20";

function leerEntero(texto: string): number | null {
  const limpio = texto.replace(/[^\d]/g, "");
  if (!limpio) return null;
  const n = Number(limpio);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export interface ValorUsadoItem {
  etiqueta: string;
  valor: string;
  vigenteDesde: string;
  fuenteUrl: string;
  fuenteNombre: string;
}

export function MarcoCalculadora({
  id,
  titulo,
  subtitulo,
  onReset,
  children,
  resultado,
  valoresUsados,
}: {
  id: string;
  titulo: string;
  subtitulo: string;
  onReset: () => void;
  children: ReactNode;
  resultado: ReactNode;
  valoresUsados: ValorUsadoItem[];
}) {
  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className="rounded-3xl border border-[var(--g-border)] bg-[var(--g-bg)] p-5 shadow-[var(--g-card-shadow)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full border border-[var(--g-border)] bg-[var(--g-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--g-muted)]">
            Ejemplo precargado · sin formulario
          </span>
          <h2 id={`${id}-titulo`} className="mt-2 text-lg font-bold tracking-[-0.015em] text-[var(--g-ink)]">
            {titulo}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--g-muted)]">{subtitulo}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[36px] shrink-0 rounded-full border border-[var(--g-border-strong)] bg-[var(--g-surface)] px-3 text-xs font-semibold text-[var(--g-ink)] transition-colors hover:border-[var(--g-ink)]"
        >
          Restablecer ejemplo
        </button>
      </div>

      <div className="mt-5 space-y-4">{children}</div>

      <div
        aria-live="polite"
        className="mt-6 rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-4 sm:p-5"
      >
        {resultado}
      </div>

      <div className="mt-4">
        <a
          href="#descarga-plantilla"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--g-ink)] px-5 text-sm font-semibold text-[var(--g-surface)] no-underline transition-opacity hover:opacity-90"
        >
          Descargar la plantilla completa (.xlsx)
        </a>
      </div>

      {valoresUsados.length > 0 ? (
        <div className="mt-4 border-t border-[var(--g-border)] pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--g-subtle)]">
            Valores usados
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-[var(--g-muted)]">
            {valoresUsados.map((v) => (
              <li key={v.etiqueta} className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span>
                  {v.etiqueta}: <strong className="font-semibold text-[var(--g-ink)]">{v.valor}</strong>
                </span>
                <span className="text-[11px] text-[var(--g-subtle)]">
                  Vigencia {v.vigenteDesde} ·{" "}
                  <a
                    href={v.fuenteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[var(--g-ink)]"
                  >
                    {v.fuenteNombre}
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-3 text-xs leading-relaxed text-[var(--g-subtle)]">
        Estimación informativa: no reemplaza asesoría legal o contable.
      </p>
    </section>
  );
}

function CalculadoraBoletaHonorariosCl({
  id,
  onInteract,
}: {
  id: string;
  onInteract: () => void;
}) {
  const [modo, setModo] = useState<ModoBoletaHonorariosCl>("bruto-a-liquido");
  const [monto, setMonto] = useState("1000000");
  const [anio, setAnio] = useState<AnioBoletaHonorariosCl>(2027);

  const montoNum = leerEntero(monto);
  const res = useMemo(
    () => (montoNum != null ? calcularBoletaHonorariosCl({ modo, monto: montoNum, anio }) : null),
    [modo, montoNum, anio]
  );

  const reset = () => {
    setModo("bruto-a-liquido");
    setMonto("1000000");
    setAnio(2027);
  };

  const param = PARAMETROS_CL.retencionHonorariosPorAnio;

  return (
    <MarcoCalculadora
      id={id}
      titulo="Calculadora de boleta de honorarios"
      subtitulo="Calcula de bruto a líquido o de líquido a bruto con la retención SII de cada año."
      onReset={reset}
      valoresUsados={[
        {
          etiqueta: `Retención ${anio}`,
          valor: `${(param.valor[anio] * 100).toFixed(2).replace(".", ",")} %`,
          vigenteDesde: `${anio}-01-01`,
          fuenteUrl: param.fuenteUrl,
          fuenteNombre: "SII / Ley 21.133",
        },
      ]}
      resultado={
        res ? (
          <>
            <p className="text-sm font-medium text-[var(--g-muted)]">
              {res.modo === "bruto-a-liquido" ? "Líquido a recibir" : "Monto bruto de la boleta"}
            </p>
            <p className="mt-0.5 text-[2rem] leading-tight font-bold tracking-[-0.03em] text-[var(--g-ink)] tabular-nums">
              {CLP.format(res.modo === "bruto-a-liquido" ? res.liquido : res.bruto)}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--g-muted)]">{res.resumenLinea}</p>
            <dl className="mt-4 divide-y divide-[var(--g-border)] border-t border-[var(--g-border)] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt className="text-[var(--g-muted)]">
                  <a href="#paso-3-bruto-a-liquido" className="underline decoration-[var(--g-border-strong)] underline-offset-2 hover:text-[var(--g-ink)]">
                    Monto bruto
                  </a>
                </dt>
                <dd className="font-semibold text-[var(--g-ink)] tabular-nums">{CLP.format(res.bruto)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt className="text-[var(--g-muted)]">
                  <a href="#paso-1-retencion-2027" className="underline decoration-[var(--g-border-strong)] underline-offset-2 hover:text-[var(--g-ink)]">
                    Tasa de retención ({res.anio})
                  </a>
                </dt>
                <dd className="font-semibold text-[var(--g-ink)] tabular-nums">
                  {(res.tasa * 100).toFixed(2).replace(".", ",")} %
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt className="text-[var(--g-muted)]">
                  <a href="#paso-3-bruto-a-liquido" className="underline decoration-[var(--g-border-strong)] underline-offset-2 hover:text-[var(--g-ink)]">
                    Retención en pesos
                  </a>
                </dt>
                <dd className="font-semibold text-[var(--g-ink)] tabular-nums">{CLP.format(res.retencion)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt className="text-[var(--g-muted)]">
                  <a href="#paso-4-liquido-a-bruto" className="underline decoration-[var(--g-border-strong)] underline-offset-2 hover:text-[var(--g-ink)]">
                    Monto líquido
                  </a>
                </dt>
                <dd className="font-semibold text-[var(--g-ink)] tabular-nums">{CLP.format(res.liquido)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-sm text-[var(--g-muted)]">Escribe un monto mayor a 0 para calcular la boleta.</p>
        )
      }
    >
      <fieldset>
        <legend className="text-sm font-semibold text-[var(--g-ink)]">¿Qué quieres calcular?</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] p-1">
          {[
            { valor: "bruto-a-liquido" as const, texto: "Bruto → Líquido" },
            { valor: "liquido-a-bruto" as const, texto: "Líquido → Bruto" },
          ].map((op) => (
            <label
              key={op.valor}
              className={[
                "flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg px-2 text-center text-sm font-medium transition-colors",
                modo === op.valor
                  ? "bg-[var(--g-ink)] text-[var(--g-surface)]"
                  : "text-[var(--g-muted)] hover:text-[var(--g-ink)]",
              ].join(" ")}
            >
              <input
                type="radio"
                name={`${id}-modo`}
                className="sr-only"
                checked={modo === op.valor}
                onChange={() => {
                  onInteract();
                  setModo(op.valor);
                }}
              />
              {op.texto}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
        <div>
          <label htmlFor={`${id}-monto`} className="text-sm font-semibold text-[var(--g-ink)]">
            {modo === "bruto-a-liquido" ? "Monto bruto (Ejemplo)" : "Líquido pactado (Ejemplo)"}
          </label>
          <div className="relative mt-1.5">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base text-[var(--g-subtle)]">
              $
            </span>
            <input
              id={`${id}-monto`}
              inputMode="numeric"
              autoComplete="off"
              value={monto}
              onChange={(e) => {
                onInteract();
                setMonto(e.target.value);
              }}
              className={`${CAMPO} pl-7`}
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-anio`} className="text-sm font-semibold text-[var(--g-ink)]">
            Año boleta
          </label>
          <select
            id={`${id}-anio`}
            value={anio}
            onChange={(e) => {
              onInteract();
              setAnio(Number(e.target.value) as AnioBoletaHonorariosCl);
            }}
            className={`${CAMPO} mt-1.5`}
          >
            {([2025, 2026, 2027, 2028] as const).map((y) => (
              <option key={y} value={y}>
                {y} ({(param.valor[y] * 100).toFixed(2).replace(".", ",")} %)
              </option>
            ))}
          </select>
        </div>
      </div>
    </MarcoCalculadora>
  );
}

export default function CalculadoraGuia({
  calculadoraId,
  pais,
  curso,
}: {
  calculadoraId: CalculadoraId;
  pais: PaisGuiaPasoAPaso;
  curso: CursoGuiaSlug;
}) {
  const id = useId();
  const interactedRef = useRef(false);
  const [interacted, setInteracted] = useState(false);

  const handleInteract = () => {
    if (!interactedRef.current) {
      interactedRef.current = true;
      setInteracted(true);
    }
  };

  useEffect(() => {
    if (!interacted) return;
    trackCalculatorResult({
      calculator_id: calculadoraId,
      page_country: pais,
      course_interest: curso,
    });
  }, [interacted, calculadoraId, pais, curso]);

  switch (calculadoraId) {
    case "boleta-honorarios-cl":
      return <CalculadoraBoletaHonorariosCl id={id} onInteract={handleInteract} />;
    case "nomina-co":
      return <CalcNominaCo id={id} onInteract={handleInteract} />;
    case "gratificacion-pe":
      return <CalcGratificacionPe id={id} onInteract={handleInteract} />;
    case "finiquito-mx":
      return <CalcFiniquitoMx id={id} onInteract={handleInteract} />;
    case "liquidacion-pe":
      return <CalcLiquidacionPe id={id} onInteract={handleInteract} />;
    case "renta-quinta-pe":
      return <CalcRentaQuintaPe id={id} onInteract={handleInteract} />;
    case "prima-co":
      return <CalcPrimaCo id={id} onInteract={handleInteract} />;
    case "vacaciones-co":
      return <CalcVacacionesCo id={id} onInteract={handleInteract} />;
    case "sueldo-uy":
      return <CalcSueldoUy id={id} onInteract={handleInteract} />;
    case "reajuste-sueldo-ipc-cl":
      return <CalcReajusteSueldoCl id={id} onInteract={handleInteract} />;
    case "alquiler-ipc-ar":
      return <CalcAlquilerAr id={id} onInteract={handleInteract} />;
    case "f29-iva-cl":
      return <CalcF29IvaCl id={id} onInteract={handleInteract} />;
    default:
      return null;
  }
}
