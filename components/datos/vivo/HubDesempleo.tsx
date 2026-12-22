import type { CSSProperties } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import type { Indicadores, Observacion } from "@/lib/datos/desempleo";
import { cifra, periodo, puntos, tasa } from "@/lib/datos/desempleo-formato";
import { RUTA_DESEMPLEO, rutaTerritorio } from "@/lib/datos/regiones";
import geometria from "./mapa-mini.json";
import { CifraViva, ConTema, MapaChile, RAMPAS, TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./Hub.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const NORTE_A_SUR = Object.keys(geometria.paths);

type Props = { serie: readonly Observacion[]; actual: Observacion; yoy: number | null; ranking: readonly Indicadores[] };

export function HubDesempleo({ serie, actual, yoy, ranking }: Props) {
  const recientes = serie.slice(-24);
  const tope = Math.ceil(Math.max(...recientes.map((o) => o.tasa)));
  const regiones = [...ranking].sort((a, b) => NORTE_A_SUR.indexOf(a.slug) - NORTE_A_SUR.indexOf(b.slug));
  const min = Math.min(...regiones.map((r) => r.tasa));
  const max = Math.max(...regiones.map((r) => r.tasa));
  // Mismos cortes que usa MapaChile, para que la muestra de color coincida con el mapa.
  const color = (v: number) => RAMPAS.empleo[Math.min(4, Math.floor(((v - min) / (max - min || 1)) * 5))];
  const valores = regiones.map((r) => ({ slug: r.slug, nombre: r.nombre, valor: r.tasa }));
  const mapa = (orientacion: "horizontal" | "vertical") => (
    <MapaChile
      regiones={valores} formato={tasa} hrefDe={rutaTerritorio} tema="empleo" orientacion={orientacion}
      etiqueta="Tasa de desocupación por región. Cada región enlaza a su detalle."
    />
  );

  return (
    <ConTema tema="empleo" className={vivo.seccion}>
      <section aria-labelledby="hub-desempleo">
        <div className={s.encabezado}>
          <TitularDoble id="hub-desempleo" gris="La tasa del país y la de cada una de sus regiones.">
            Observatorio de Desempleo en Chile
          </TitularDoble>
          <p>Encuesta Nacional de Empleo del INE, trimestre móvil {periodo(actual.p)}.</p>
        </div>

        <div className={vivo.bloque}>
          <div className={s.empleoArriba}>
            <div>
              <p className={s.gigante} data-tasa-hero={actual.tasa}>
                <CifraViva alVer texto={`${cifra(actual.tasa)} %`} />
              </p>
              <p className={s.empleoTexto}>
                de la fuerza de trabajo está buscando empleo.
                {yoy !== null ? <span data-yoy-hero={yoy}> {puntos(yoy)} respecto de hace un año.</span> : null}
              </p>
            </div>
            <figure className={s.serie}>
              <div className={s.columnas} role="img" aria-label={`Tasa de desocupación de los últimos ${recientes.length} trimestres móviles, de ${tasa(recientes[0].tasa)} en ${periodo(recientes[0].p)} a ${tasa(actual.tasa)} en ${periodo(actual.p)}.`}>
                {recientes.map((o, i) => (
                  <i key={o.p} title={`${periodo(o.p)}: ${tasa(o.tasa)}`} style={vars({ "--h": `${(o.tasa / tope) * 100}%`, "--i": i })}>
                    {i === 0 || i === recientes.length - 1 ? <b aria-hidden="true">{cifra(o.tasa)}</b> : null}
                  </i>
                ))}
              </div>
              <figcaption>
                <span>{periodo(recientes[0].p)}</span>
                <span>Últimos {recientes.length} trimestres móviles, eje desde 0 %</span>
                <span>{periodo(actual.p)}</span>
              </figcaption>
            </figure>
          </div>

          <div className={s.pais}>
            <div className={s.mapaAncho}>
              <p className={s.orientacion}><span>Norte</span><span>Sur</span></p>
              {mapa("horizontal")}
            </div>
            <div className={s.mapaAlto}>{mapa("vertical")}</div>
            <ul className={s.regiones}>
              {regiones.map((r) => (
                <li key={r.slug}>
                  <Link href={rutaTerritorio(r.slug)}>
                    <i aria-hidden="true" style={{ background: color(r.tasa) }} />
                    <span>{r.nombre}</span>
                    <strong>{tasa(r.tasa)}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className={s.leyenda}>Color más oscuro, tasa más alta. Toca una región para ver su detalle.</p>

          <div className={s.botones}>
            <Link href={RUTA_DESEMPLEO} className={vivo.boton}>Ver desempleo por región</Link>
            <Link href={`${RUTA_DESEMPLEO}/jovenes`} className={`${vivo.boton} ${s.botonBlanco}`}>Empleo juvenil</Link>
          </div>
        </div>
      </section>
    </ConTema>
  );
}
