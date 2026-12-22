"use client";

import { useRef, type CSSProperties } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartExportBar } from "@/components/datos/chart-export/ChartExportBar";
import type { CarreraTipoData } from "@/lib/datos/carreras";
import { pesos } from "@/lib/datos/formato";
import s from "@/components/datos/vivo/Ficha.module.css";

interface PercentilesProps {
  pct: CarreraTipoData["pct"];
  factorIpc?: number;
  etiquetaPesos?: string;
  carreraSlug?: string;
  carreraNombre?: string;
  tipoCorto?: string;
  edicion?: string;
}

interface CortePercentil {
  titulo: string;
  p10: number | null;
  p25: number | null;
  p50: number | null;
  p75: number | null;
  p90: number | null;
}

/** Titulados que caen entre cortes consecutivos: P10-P25, P25-P50, P50-P75 y P75-P90. */
const TRAMOS = [
  { de: "p10", a: "p25", parte: 15, color: "#b7bff8" },
  { de: "p25", a: "p50", parte: 25, color: "#3442de" },
  { de: "p50", a: "p75", parte: 25, color: "#3442de" },
  { de: "p75", a: "p90", parte: 15, color: "#b7bff8" },
] as const;

const COLUMNAS = [
  { k: "p10", t: "10 % menor" },
  { k: "p25", t: "Percentil 25" },
  { k: "p50", t: "Mediana (P50)" },
  { k: "p75", t: "Percentil 75" },
  { k: "p90", t: "10 % mayor" },
] as const;

/** Densidad del tramo: titulados por peso de ancho. Sólo existe si hay ambos extremos. */
function densidad(corte: CortePercentil, t: (typeof TRAMOS)[number]) {
  const de = corte[t.de];
  const a = corte[t.a];
  return de !== null && a !== null && a > de ? t.parte / (a - de) : 0;
}

function Distribucion({
  corte,
  maxGlobal,
  maxDensidad,
  factorIpc,
}: {
  corte: CortePercentil;
  maxGlobal: number;
  maxDensidad: number;
  factorIpc: number;
}) {
  const esc = (v: number | null) => (v !== null ? Math.round(v * factorIpc) : null);
  const posicion = (v: number) => Math.max(0, Math.min(100, ((v * factorIpc) / maxGlobal) * 100));

  if (corte.p10 === null && corte.p50 === null && corte.p90 === null) {
    return (
      <div className={s.distFila}>
        <h3>{corte.titulo}</h3>
        <p className={s.nada}>Sin información suficiente de dispersión salarial para este año.</p>
      </div>
    );
  }

  return (
    <div className={s.distFila}>
      <h3>
        {corte.titulo}
        {corte.p50 !== null ? <span>Sueldo típico (mediana): {pesos(esc(corte.p50))}</span> : null}
      </h3>
      <div className={s.distLienzo} aria-hidden="true">
        {TRAMOS.map((t) => {
          const d = densidad(corte, t);
          return d > 0 ? (
            <i
              key={t.de}
              style={
                {
                  left: `${posicion(corte[t.de]!)}%`,
                  width: `${posicion(corte[t.a]!) - posicion(corte[t.de]!)}%`,
                  "--h": `${(d / maxDensidad) * 100}%`,
                  "--c": t.color,
                } as CSSProperties
              }
            />
          ) : null;
        })}
        {corte.p50 !== null ? <u style={{ left: `${posicion(corte.p50)}%` }} /> : null}
      </div>
      <dl className={s.distValores}>
        {COLUMNAS.map((c) => (
          <div key={c.k}>
            <dt>{c.t}</dt>
            <dd>{pesos(esc(corte[c.k]))}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Percentiles({
  pct,
  factorIpc = 1,
  etiquetaPesos = "pesos de sep-2026",
  carreraSlug = "carrera",
  carreraNombre = "Carrera",
  tipoCorto,
  edicion = "2026-2027",
}: PercentilesProps) {
  const captureRef = useRef<HTMLDivElement>(null);
  const cortes: CortePercentil[] = [
    {
      titulo: "Al 1.er año de egresar",
      p10: pct.p10_1,
      p25: pct.p25_1,
      p50: pct.p50_1,
      p75: pct.p75_1,
      p90: pct.p90_1,
    },
    {
      titulo: "Al 5.º año de egresar",
      p10: pct.p10_5,
      p25: pct.p25_5,
      p50: pct.p50_5,
      p75: pct.p75_5,
      p90: pct.p90_5,
    },
  ];

  const valores = [
    pct.p90_1,
    pct.p90_5,
    pct.p75_1,
    pct.p75_5,
    pct.p50_1,
    pct.p50_5,
  ]
    .filter((v): v is number => v !== null && v > 0)
    .map((v) => v * factorIpc);

  const maxGlobal = valores.length > 0 ? Math.max(...valores) * 1.02 : 1;
  const maxDensidad = Math.max(0, ...cortes.flatMap((c) => TRAMOS.map((t) => densidad(c, t)))) || 1;

  return (
    <Card className={s.panel}>
      <div ref={captureRef} className="space-y-4">
        <CardHeader className="px-6">
          <CardTitle className={s.tituloPanel}>¿Cuánto varía el sueldo dentro de esta carrera?</CardTitle>
          <CardDescription className="text-sm">
            Mientras más alto el bloque, más titulados se concentran en ese tramo. En azul, la mitad
            central (P25 a P75); la línea negra es la mediana. En {etiquetaPesos}.
          </CardDescription>
        </CardHeader>

        <CardContent className={s.dist}>
          {cortes.map((corte) => (
            <Distribucion
              key={corte.titulo}
              corte={corte}
              maxGlobal={maxGlobal}
              maxDensidad={maxDensidad}
              factorIpc={factorIpc}
            />
          ))}
        </CardContent>
      </div>
      <div className="px-6">
        <ChartExportBar
          targetRef={captureRef}
          chartId={`carreras-percentiles-${carreraSlug}`}
          title={`Distribución de sueldos: ${carreraNombre}${tipoCorto ? ` (${tipoCorto})` : ""}`}
          sourceLabel={`mifuturo.cl (SIES, Mineduc), edición ${edicion}`}
          dataset="carreras"
          country="CL"
          canonicalPath={`/datos/carreras/${carreraSlug}`}
          period={etiquetaPesos}
          actions={["png", "csv"]}
          variant="shadcn"
          csv={{
            separator: ";",
            decimalComma: true,
            columns: [
              "Año de egreso",
              `P10 (${etiquetaPesos})`,
              `P25 (${etiquetaPesos})`,
              `Mediana P50 (${etiquetaPesos})`,
              `P75 (${etiquetaPesos})`,
              `P90 (${etiquetaPesos})`,
            ],
            rows: cortes.map((c) => [
              c.titulo,
              c.p10 !== null ? Math.round(c.p10 * factorIpc) : null,
              c.p25 !== null ? Math.round(c.p25 * factorIpc) : null,
              c.p50 !== null ? Math.round(c.p50 * factorIpc) : null,
              c.p75 !== null ? Math.round(c.p75 * factorIpc) : null,
              c.p90 !== null ? Math.round(c.p90 * factorIpc) : null,
            ]),
          }}
        />
      </div>
    </Card>
  );
}
