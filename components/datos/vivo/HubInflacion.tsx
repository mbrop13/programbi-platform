import type { CSSProperties } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { mesCorto, mesLargo, pesos, variacionPorcentual } from "@/lib/datos/formato";
import type { PuntoIpc } from "@/lib/datos/ipc";
import { CifraViva, ConTema, TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./Hub.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const W = 640, H = 320, IZQ = 36, DER = 12, ARRIBA = 40, ABAJO = 28, MIN = 100, MAX = 116;
const decimal = new Intl.NumberFormat("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const r1 = (n: number) => Math.round(n * 10) / 10;

type Props = { serie: readonly PuntoIpc[]; var12: number | null; rindeHoy: number | null; mesHace12: string };

export function HubInflacion({ serie, var12, rindeHoy, mesHace12 }: Props) {
  const ultimo = serie[serie.length - 1];
  const x = (i: number) => r1(IZQ + (i * (W - IZQ - DER)) / (serie.length - 1));
  const y = (v: number) => r1(H - ABAJO - ((v - MIN) / (MAX - MIN)) * (H - ABAJO - ARRIBA));
  const desde = Math.max(0, serie.findIndex((p) => p.m === mesHace12));
  const camino = (ini: number, fin: number) =>
    serie.slice(ini, fin + 1).map((p, k) => `${k ? "L" : "M"}${x(ini + k)} ${y(p.v)}`).join("");
  const fin = serie.length - 1;
  const enPct = (px: number, py: number) => vars({ "--x": `${r1((px / W) * 100)}%`, "--y": `${r1((py / H) * 100)}%` });

  return (
    <ConTema tema="ipc" className={vivo.seccion}>
      <section aria-labelledby="hub-ipc">
        <div className={s.encabezado}>
          <TitularDoble id="hub-ipc" gris="Cuánto subieron los precios y qué le pasó a tu sueldo.">
            Calculadora de inflación
          </TitularDoble>
          <p>Índice de Precios al Consumidor (IPC) del INE, {mesLargo(ultimo.m)}.</p>
        </div>

        <div className={s.ipc}>
          <div className={s.ipcCifra}>
            <strong className={s.gigante}>
              <CifraViva alVer texto={var12 !== null ? variacionPorcentual(var12) : "s/d"} />
            </strong>
            <p>subieron los precios en los últimos 12 meses.</p>
          </div>

          <figure className={s.curva}>
            <div className={s.lienzo}>
              <svg
                viewBox={`0 0 ${W} ${H}`} role="img"
                aria-label={`Índice IPC mensual, de ${mesLargo(serie[0].m)} (${decimal.format(serie[0].v)}) a ${mesLargo(ultimo.m)} (${decimal.format(ultimo.v)}).`}
              >
                {[100, 105, 110, 115].map((v) => <line key={v} className={s.rejilla} x1={IZQ} x2={W} y1={y(v)} y2={y(v)} />)}
                <path className={s.area} d={`${camino(desde, fin)}L${x(fin)} ${H - ABAJO}L${x(desde)} ${H - ABAJO}Z`} />
                <path className={s.lineaPrevia} d={camino(0, desde)} />
                <path className={`${s.linea} ${vivo.trazo} ${vivo.alVer}`} pathLength={1} d={camino(desde, fin)} />
                <circle className={s.hito} cx={x(desde)} cy={y(serie[desde].v)} r="5.5" />
                <circle className={s.hitoFin} cx={x(fin)} cy={y(ultimo.v)} r="7" />
                {serie.map((p, i) => (
                  <rect key={p.m} className={s.zona} x={x(i) - 8} y={ARRIBA - 12} width="16" height={H - ABAJO - ARRIBA + 12}>
                    <title>{`${mesLargo(p.m)}: índice ${decimal.format(p.v)}`}</title>
                  </rect>
                ))}
              </svg>
              {[100, 105, 110, 115].map((v) => (
                <span key={v} aria-hidden="true" className={s.ejeY} style={enPct(0, y(v))}>{v}</span>
              ))}
              {serie.map((p, i) => (p.m.endsWith("-01")
                ? <span key={p.m} aria-hidden="true" className={s.ejeX} style={enPct(x(i), H)}>{p.m.slice(0, 4)}</span>
                : null))}
              <span aria-hidden="true" className={s.punta} style={enPct(x(desde), y(serie[desde].v))}>
                {mesCorto(serie[desde].m)} · {decimal.format(serie[desde].v)}
              </span>
              <span aria-hidden="true" className={s.punta} data-fin style={enPct(x(fin), y(ultimo.v))}>
                {mesCorto(ultimo.m)} · {decimal.format(ultimo.v)}
              </span>
            </div>
            <figcaption>Índice IPC, base 2023 = 100. En color, los últimos 12 meses.</figcaption>
          </figure>
        </div>

        {rindeHoy !== null ? (
          <div className={`${vivo.bloque} ${s.sueldo}`}>
            <p className={s.frase}>
              Un sueldo de <strong>$1.000.000</strong> sin reajuste desde {mesCorto(mesHace12)} hoy
              compra lo mismo que <strong>{pesos(rindeHoy)}</strong>.
            </p>
            <div className={s.billetes} aria-hidden="true" style={vars({ "--parte": rindeHoy / 1_000_000 })}>
              <span className={s.rotuloBillete}>{mesCorto(mesHace12)}</span>
              <div className={s.billete}>$1.000.000</div>
              <span className={s.rotuloBillete}>{mesCorto(ultimo.m)}</span>
              <div className={s.pista}>
                <div className={s.queda}>{pesos(rindeHoy)}</div>
                <div className={s.perdido} />
              </div>
              <span />
              <p className={s.diferencia}>{pesos(1_000_000 - rindeHoy)} menos de poder de compra</p>
            </div>
            <Link href="/datos/inflacion" className={vivo.boton}>Calcular mi pérdida por inflación</Link>
          </div>
        ) : (
          <Link href="/datos/inflacion" className={vivo.boton}>Calcular mi pérdida por inflación</Link>
        )}
      </section>
    </ConTema>
  );
}
