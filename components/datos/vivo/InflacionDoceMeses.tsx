import type { CSSProperties } from "react";
import { cifra, mesCorto, mesLargo, variacionPorcentual } from "@/lib/datos/formato";
import type { PuntoIpc } from "@/lib/datos/ipc";
import { CifraViva } from "./Vivo";
import s from "./InflacionDoceMeses.module.css";

/** La inflación a 12 meses como cifra gigante y la variación real de cada uno de esos meses. */
export function InflacionDoceMeses({ serie, anual }: { serie: readonly PuntoIpc[]; anual: number }) {
  const meses = serie.slice(-13).flatMap((p, i, a) => (i ? [{ m: p.m, v: (p.v / a[i - 1].v - 1) * 100 }] : []));
  const ultimo = serie[serie.length - 1];
  const inicio = serie[serie.length - 13];
  if (!ultimo || !inicio) return null;
  const alto = Math.max(...meses.map((x) => Math.max(0, x.v)));
  const bajo = Math.max(...meses.map((x) => Math.max(0, -x.v)));
  const total = alto + bajo || 1;
  const signo = (v: number) => `${v > 0.05 ? "+" : v < -0.05 ? "−" : ""}${cifra(Math.abs(v))}`;

  return (
    <section aria-labelledby="inflacion-12-meses" className={s.seccion}>
      <h2 id="inflacion-12-meses" className={s.titulo}>
        Inflación de los últimos 12 meses
      </h2>
      <p className={s.gigante}>
        <CifraViva texto={variacionPorcentual(anual)} alVer />
      </p>
      <p className={s.detalle}>
        {mesLargo(inicio.m)} a {mesLargo(ultimo.m)}. Índice actual: {ultimo.v.toFixed(2).replace(".", ",")} puntos
        (base 2023 = 100).
      </p>
      <p className={s.rotulo}>Variación de cada mes, en %</p>
      <ol className={s.barras} style={{ "--cero": `${(alto / total) * 100}%` } as CSSProperties}>
        {meses.map((x, i) => (
          <li key={x.m} style={{ "--i": i } as CSSProperties} title={`${mesLargo(x.m)}: ${signo(x.v)} %`}>
            <span className={s.valor}>{signo(x.v)}</span>
            <span className={s.caja} aria-hidden="true">
              <span
                className={s.barra}
                data-baja={x.v < 0 || undefined}
                style={{
                  height: `${Math.max(0.8, (Math.abs(x.v) / total) * 100)}%`,
                  top: `${((x.v < 0 ? alto : alto - x.v) / total) * 100}%`,
                }}
              />
            </span>
            <span className={s.mes} aria-hidden="true">
              {mesCorto(x.m).slice(0, 3)}
            </span>
            <span className="sr-only">% en {mesLargo(x.m)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
