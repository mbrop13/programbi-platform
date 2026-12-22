import type { CSSProperties } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { entero, pesos, porcentaje } from "@/lib/datos/formato";
import { datosEnjambre } from "./enjambre";
import { CifraViva, ConTema, TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./Hub.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const TONOS = ["#a9b2fb", "#8491f8", "#5c6bee", "#3442de", "#1d2794"];

type Props = {
  genericas: number;
  programas: number;
  edicion: string;
  medicina: { ing4: number; emp1: number | null } | null;
};

/** Escena ancha: cada punto es una carrera, ubicada por su sueldo. Dibujo estático hecho en el servidor. */
export function HubCarreras({ genericas, programas, edicion, medicina }: Props) {
  const { puntos, sueldo } = datosEnjambre();
  const primero = puntos[0];

  const nube = (movil: boolean) => {
    const w = movil ? 340 : 1120;
    const h = movil ? 540 : 430;
    const vista = movil ? 3 : 0;
    return (
      <div className={movil ? s.nubeMovil : s.nubeAncha}>
        <svg
          viewBox={`0 0 ${w} ${h}`} role="img"
          aria-label={`${puntos.length} carreras ordenadas por sueldo bruto al 4.º año. La más alta es ${primero.nombre}, con ${pesos(primero.ing4)}.`}
        >
          {(movil ? sueldo.alto : sueldo.ancho).map((m) => (movil
            ? <line key={m.texto} className={s.rejilla} x1="44" x2={w} y1={(m.pos * h) / 100} y2={(m.pos * h) / 100} />
            : <line key={m.texto} className={s.rejilla} y1="0" y2={h - 28} x1={(m.pos * w) / 100} x2={(m.pos * w) / 100} />))}
          {puntos.map((p) => {
            const cx = Math.round(p.pos[vista][0] * w) / 100;
            const cy = Math.round(p.pos[vista][1] * h) / 100;
            return (
              <circle
                key={p.slug} cx={cx} cy={cy} r={movil ? Math.round(p.r * 5.5) / 10 : p.r} fill={TONOS[p.q]}
                style={vars({ "--q": p.q, "--dx": `${movil ? 0 : Math.round(34 - cx)}px`, "--dy": `${movil ? Math.round(h - 40 - cy) : 0}px` })}
              >
                <title>{`${p.nombre}: ${pesos(p.ing4)}`}</title>
              </circle>
            );
          })}
        </svg>
        {(movil ? sueldo.alto : sueldo.ancho).map((m) => (
          <span key={m.texto} aria-hidden="true" className={movil ? s.marcaY : s.marcaX} style={vars({ "--p": `${m.pos}%` })}>
            {m.texto}
          </span>
        ))}
        <span aria-hidden="true" className={s.rotulo} style={vars({ "--x": `${primero.pos[vista][0]}%`, "--y": `${primero.pos[vista][1]}%` })}>
          {primero.nombre}
        </span>
      </div>
    );
  };

  return (
    <ConTema tema="carreras" className={vivo.seccion}>
      <section aria-labelledby="hub-carreras">
        <div className={s.encabezado}>
          <TitularDoble id="hub-carreras" gris="y cuánto cuesta estudiar?">
            ¿Cuánto ganan, qué tan rápido encuentran pega
          </TitularDoble>
          <p>
            Universidades, institutos profesionales y CFT con datos de mifuturo.cl (Mineduc),
            edición {edicion}. {genericas} carreras y {entero(programas)} programas 2026.
          </p>
        </div>

        <div className={vivo.bloque}>
          {nube(false)}
          {nube(true)}
          <p className={s.leyenda}>
            <span className={s.soloAncho}>Más a la derecha, mayor sueldo bruto mensual al 4.º año.</span>
            <span className={s.soloMovil}>Más arriba, mayor sueldo bruto mensual al 4.º año.</span>{" "}
            Cada punto es una carrera; su tamaño, la cantidad de titulados.
          </p>

          <div className={s.ejemplo}>
            {medicina ? (
              <Link href="/datos/carreras/medicina" className={s.ejemploEnlace}>
                <span>Ejemplo: Medicina en universidades, al 4.º año</span>
                <strong><CifraViva alVer texto={pesos(medicina.ing4)} /></strong>
                <span>bruto mensual promedio · {porcentaje(medicina.emp1)} con empleo al 1.er año</span>
              </Link>
            ) : <span />}
            <div className={s.botones}>
              <Link href="/datos/carreras" className={vivo.boton}>Ver el ranking de carreras</Link>
              <Link href="/datos/carreras/comparar" className={`${vivo.boton} ${s.botonBlanco}`}>Comparar carreras</Link>
            </div>
          </div>
        </div>
      </section>
    </ConTema>
  );
}
