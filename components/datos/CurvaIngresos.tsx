"use client";

import { useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartExportBar } from "@/components/datos/chart-export/ChartExportBar";
import { pesos, pesosEje, variacionPorcentual } from "@/lib/datos/formato";
import s from "@/components/datos/vivo/Ficha.module.css";

interface CurvaIngresosProps {
  ing: (number | null)[];
  factorIpc?: number;
  etiquetaPesos?: string;
  carreraSlug?: string;
  carreraNombre?: string;
  tipoCorto?: string;
  edicion?: string;
}

const ETIQUETAS_ANOS = ["1.er año", "2.º año", "3.er año", "4.º año", "5.º año"] as const;

export function CurvaIngresos({
  ing,
  factorIpc = 1,
  etiquetaPesos = "pesos de sep-2026",
  carreraSlug = "carrera",
  carreraNombre = "Carrera",
  tipoCorto,
  edicion = "2026-2027",
}: CurvaIngresosProps) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [elegido, setElegido] = useState<number | null>(null);
  const puntos = ETIQUETAS_ANOS.map((ano, idx) => {
    const raw = ing[idx] ?? null;
    const valor = raw !== null ? Math.round(raw * factorIpc) : null;
    return { ano, valor, idx };
  });

  const conDatos = puntos.filter(
    (p): p is { ano: (typeof ETIQUETAS_ANOS)[number]; valor: number; idx: number } =>
      p.valor !== null
  );
  const primerDato = conDatos.length > 0 ? conDatos[0] : null;
  const ultimoDato = conDatos.length > 0 ? conDatos[conDatos.length - 1] : null;

  const crecimientoRatio =
    primerDato &&
    ultimoDato &&
    primerDato.idx !== ultimoDato.idx &&
    primerDato.valor > 0
      ? (ultimoDato.valor - primerDato.valor) / primerDato.valor
      : null;

  const etiquetaCrecimiento =
    primerDato && ultimoDato
      ? primerDato.idx === 0 && ultimoDato.idx === 4
        ? "del 1.º al 5.º año"
        : `de ${primerDato.ano} a ${ultimoDato.ano}`
      : "";

  if (conDatos.length === 0) {
    return (
      <Card className={s.panel}>
        <CardHeader className="px-6">
          <CardTitle className={s.tituloPanel}>
            Evolución del sueldo (1.er a 5.º año)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 px-6 text-sm text-muted-foreground">
          <p>
            No hay suficientes casos publicados para graficar la curva de ingresos por año de
            egreso.
          </p>
          <p className="text-xs">
            Cada año corresponde a cohortes distintas; no es el aumento de una misma persona.
          </p>
        </CardContent>
      </Card>
    );
  }

  const activo = elegido !== null && puntos[elegido].valor !== null ? elegido : ultimoDato!.idx;
  const mayor = Math.max(...conDatos.map((p) => p.valor));
  const salto = mayor > 2_500_000 ? 1_000_000 : 500_000;
  const tope = Math.ceil((mayor * 1.04) / salto) * salto;
  const x = (i: number) => 6 + i * 22;
  const y = (valor: number) => 100 - (valor / tope) * 100;
  const linea = `M${conDatos.map((p) => `${x(p.idx)} ${y(p.valor).toFixed(2)}`).join(" L")}`;
  const marcas = Array.from({ length: Math.round(tope / salto) + 1 }, (_, i) => i * salto);
  const seleccion = puntos[activo];

  return (
    <Card className={s.panel}>
      <div ref={captureRef} className="space-y-4">
        <CardHeader className="px-6">
          <CardTitle className={s.tituloPanel}>Sueldo bruto mensual del 1.er al 5.º año</CardTitle>
          <CardDescription className="text-sm">
            Expresado en {etiquetaPesos} · Titulados con empleo formal
          </CardDescription>
        </CardHeader>

        <CardContent className={s.curva}>
          <p className={s.curvaLectura} aria-live="polite">
            <strong>{pesos(seleccion.valor)}</strong>
            <span>
              al {seleccion.ano}
              {crecimientoRatio !== null ? ` · ${variacionPorcentual(crecimientoRatio)} ${etiquetaCrecimiento}` : ""}
            </span>
          </p>

          <div className={s.plano}>
            {marcas.map((m) => (
              <i key={m} className={s.rejilla} style={{ top: `${y(m)}%` }} aria-hidden="true">
                <span>{pesosEje(m)}</span>
              </i>
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path fill="#3442de" fillOpacity={0.1} d={`${linea} L${x(ultimoDato!.idx)} 100 L${x(primerDato!.idx)} 100 Z`} />
              <path
                d={linea}
                fill="none"
                stroke="#3442de"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {conDatos.map((p) => (
              <span
                key={p.idx}
                className={s.nodo}
                data-activo={p.idx === activo || undefined}
                style={{ left: `${x(p.idx)}%`, top: `${y(p.valor)}%` }}
                aria-hidden="true"
              >
                <b>
                  <span>{pesos(p.valor)}</span>
                  <span>{pesosEje(Math.round(p.valor / 100_000) * 100_000)}</span>
                </b>
              </span>
            ))}
            <div className={s.columnas} role="group" aria-label="Elegir año desde la titulación">
              {puntos.map((p) => (
                <button
                  key={p.ano}
                  type="button"
                  aria-pressed={p.idx === activo}
                  aria-label={`${p.ano}: ${p.valor === null ? "sin dato" : pesos(p.valor)}`}
                  onClick={() => setElegido(p.idx)}
                  onPointerEnter={() => setElegido(p.idx)}
                  onFocus={() => setElegido(p.idx)}
                  disabled={p.valor === null}
                >
                  {p.ano}
                </button>
              ))}
            </div>
          </div>

          <p className={s.pie}>
            Cada punto refleja una generación distinta de egresados; sirve como referencia de
            progresión salarial, no como aumento garantizado.
          </p>
        </CardContent>
      </div>
      <div className="px-6">
        <ChartExportBar
          targetRef={captureRef}
          chartId={`carreras-curva-${carreraSlug}`}
          title={`Evolución de sueldo 1.º a 5.º año: ${carreraNombre}${tipoCorto ? ` (${tipoCorto})` : ""}`}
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
            columns: ["Año desde titulación", `Sueldo bruto promedio (${etiquetaPesos})`],
            rows: puntos.map((p) => [p.ano, p.valor]),
          }}
        />
      </div>
    </Card>
  );
}
