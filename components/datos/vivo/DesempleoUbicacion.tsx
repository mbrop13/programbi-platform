import type { CSSProperties } from "react";
import { numero, type FilaMapa } from "../mapa-ranking-utils";
import { DesempleoMapa } from "./DesempleoMapa";
import { CifraViva, TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./DesempleoUbicacion.module.css";

/** Dónde queda una región: puesto entre las 16, distancia a Chile y lugar en el mapa. */
export function DesempleoUbicacion({ filas, slug, nombre, tasaChile, brecha, periodo }: {
  filas: readonly FilaMapa[];
  slug: string;
  nombre: string;
  tasaChile: number;
  brecha: string;
  periodo: string;
}) {
  const orden = [...filas].sort((a, b) => b.tasa - a.tasa);
  const puesto = orden.findIndex((f) => f.slug === slug) + 1;
  const region = orden[puesto - 1];
  if (!region) return null;
  const tope = Math.max(tasaChile, ...filas.map((f) => f.tasa));
  const pares = [
    { nombre, tasa: region.tasa, nota: region.nota, propia: true },
    { nombre: "Chile", tasa: tasaChile, nota: undefined, propia: false },
  ];
  return (
    <section className={vivo.seccion} aria-labelledby="titulo-ubicacion">
      <TitularDoble id="titulo-ubicacion" gris={`${periodo}, frente a Chile y las otras regiones.`}>Dónde queda {nombre}</TitularDoble>
      <div className={`${vivo.bloque} ${s.escena}`}>
        <div className={s.cabeza}>
          <p className={s.puesto}>
            <span>Puesto</span>
            <strong><CifraViva texto={String(puesto)} alVer /></strong>
            <span>de {filas.length}, de mayor a menor tasa</span>
          </p>
          <div className={s.duelo}>
            {pares.map((par, i) => (
              <div key={par.nombre}>
                <p>
                  <span>{par.nombre}</span>
                  <strong>{numero(par.tasa)} %{par.nota && <sup>{par.nota}</sup>}</strong>
                </p>
                <span className={s.canal} aria-hidden="true">
                  <span className={`${vivo.crecer} ${vivo.alVer}`} data-propia={par.propia || undefined} style={{ width: `${(par.tasa / tope) * 100}%`, "--i": i } as CSSProperties} />
                </span>
              </div>
            ))}
            <p className={s.brecha}>Diferencia con Chile: <strong>{brecha}</strong></p>
          </div>
        </div>
        <DesempleoMapa filas={filas} periodo={periodo} resaltar={slug} />
        <div className={s.columnas} role="img" aria-label={`Tasas de las ${filas.length} regiones de mayor a menor. ${nombre} está en el puesto ${puesto} con ${numero(region.tasa)} %. Chile: ${numero(tasaChile)} %.`}>
          {orden.map((f) => (
            <span key={f.slug} title={`${f.nombre}: ${numero(f.tasa)} %`} data-propia={f.slug === slug || undefined} data-nota={f.nota} style={{ height: `${(f.tasa / tope) * 100}%` }} />
          ))}
          <i style={{ bottom: `${(tasaChile / tope) * 100}%` }} />
        </div>
        <p className={s.pie}>
          <span>{orden[0].nombre} {numero(orden[0].tasa)} %</span>
          <span>La línea marca Chile, {numero(tasaChile)} %</span>
          <span>{orden.at(-1)!.nombre} {numero(orden.at(-1)!.tasa)} %</span>
        </p>
        {filas.some((f) => f.nota) && <p className={s.pie}>Las rayas señalan estimaciones con nota de calidad del INE: a, poco fiable; b, no fiable.</p>}
      </div>
    </section>
  );
}
