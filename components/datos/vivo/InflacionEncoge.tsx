"use client";

import { useState, type CSSProperties } from "react";
import { mesCorto, mesLargo, pesos } from "@/lib/datos/formato";
import { ajustarPorIpc, type PuntoIpc } from "@/lib/datos/ipc";
import s from "./InflacionEncoge.module.css";

const MONTOS = [500_000, 1_000_000, 4_500_000] as const;

/** Misma matemática que la calculadora (InflacionInteractiva): monto / factor, redondeado al peso. */
export function InflacionEncoge({ serie }: { serie: readonly PuntoIpc[] }) {
  const n = serie.length;
  const ultimo = serie[n - 1];
  const [montoRaw, setMontoRaw] = useState("1000000");
  const [i, setI] = useState(Math.max(0, n - 13));
  if (!ultimo) return null;

  const desde = serie[i] ?? ultimo;
  const monto = Number(montoRaw);
  const calculo = ajustarPorIpc(monto, desde.m, ultimo.m, serie);
  if (!calculo) return null;
  const rinde = Math.round(monto / calculo.factor);
  const perdida = monto - rinde;
  const pct = Math.abs((1 / calculo.factor - 1) * 100).toFixed(1).replace(".", ",");
  const proporcion = Math.min(1, 1 / calculo.factor);

  // Curva del IPC: el punto k se ubica en la misma posición horizontal que el paso k del control.
  const valores = serie.map((p) => p.v);
  const min = Math.min(...valores);
  const rango = Math.max(...valores) - min || 1;
  const x = (k: number) => (k / Math.max(1, n - 1)) * 1000;
  const y = (v: number) => 92 - ((v - min) / rango) * 80;
  const linea = (puntos: readonly PuntoIpc[], inicio: number) =>
    puntos.map((p, k) => `${k ? "L" : "M"}${x(k + inicio).toFixed(1)} ${y(p.v).toFixed(1)}`).join("");
  const posicion = i / Math.max(1, n - 1);
  const coma = (v: number) => v.toFixed(2).replace(".", ",");

  return (
    <section aria-labelledby="inflacion-encoge" className={s.isla}>
      <div className={s.cabecera}>
        <h2 id="inflacion-encoge" className={s.titulo}>
          La plata que se encoge
        </h2>
        <div className={s.monto}>
          <label htmlFor="encoge-monto">Tu monto</label>
          <span className={s.campo}>
            <span aria-hidden="true">$</span>
            <input
              id="encoge-monto"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={montoRaw ? monto.toLocaleString("es-CL") : ""}
              onChange={(e) => setMontoRaw(e.target.value.replace(/\D/g, "").slice(0, 12))}
            />
          </span>
          <span className={s.rapidos}>
            {MONTOS.map((m) => (
              <button key={m} type="button" aria-pressed={monto === m} onClick={() => setMontoRaw(String(m))}>
                {pesos(m)}
              </button>
            ))}
          </span>
        </div>
      </div>

      <div className={s.billete}>
        <div className={s.relleno} style={{ "--p": proporcion } as CSSProperties} />
        <div className={s.lectura}>
          <p>
            {pesos(monto)} de {mesLargo(desde.m)} hoy compran como
          </p>
          <output htmlFor="encoge-monto encoge-mes" className={s.cifra} data-encoge="rinde">
            {pesos(rinde)}
          </output>
        </div>
      </div>

      <dl className={s.saldo}>
        <div>
          <dt>
            <span className={s.muestra} aria-hidden="true" />
            Poder de compra {perdida < 0 ? "ganado" : "perdido"}
          </dt>
          <dd data-encoge="perdida">
            {pesos(Math.abs(perdida))} <small>({pct} %)</small>
          </dd>
        </div>
        <div>
          <dt>Para comprar lo mismo necesitas</dt>
          <dd data-encoge="ajustado">{pesos(calculo.montoAjustado)}</dd>
        </div>
      </dl>

      <div className={s.linea}>
        <label htmlFor="encoge-mes">
          Arrastra el mes de partida: <strong>{mesLargo(desde.m)}</strong>{" "}
          <span>
            (IPC {coma(desde.v)}, hasta {mesLargo(ultimo.m)}: {coma(ultimo.v)})
          </span>
        </label>
        <div className={s.pista}>
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
            <path className={s.area} d={`${linea(serie.slice(i), i)}L1000 100L${x(i)} 100Z`} />
            <path className={s.curva} d={linea(serie, 0)} />
            <path className={s.tramo} d={linea(serie.slice(i), i)} />
          </svg>
          <span className={s.marca} aria-hidden="true" style={{ left: `${posicion * 100}%`, top: `${y(desde.v)}%` }} />
        </div>
        <input
          id="encoge-mes"
          type="range"
          min={0}
          max={n - 1}
          step={1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-valuetext={`${mesLargo(desde.m)}: ${pesos(monto)} compran como ${pesos(rinde)}`}
        />
        <div className={s.extremos} aria-hidden="true">
          <span>{mesCorto(serie[0].m)}</span>
          <span>{mesCorto(ultimo.m)}</span>
        </div>
      </div>
    </section>
  );
}
