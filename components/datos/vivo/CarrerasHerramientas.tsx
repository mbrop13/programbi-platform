import type { CSSProperties, ReactNode } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { pesos } from "@/lib/datos/formato";
import { TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./CarrerasHerramientas.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Herramienta({ href, titulo, desc, className, children }: {
  href: string; titulo: string; desc: string; className: string; children: ReactNode;
}) {
  return (
    <li className={className}>
      <Link href={href} className={`${vivo.bloque} ${s.pieza}`}>
        <span className={s.texto}>
          <span className={s.titulo}>{titulo}</span>
          <span className={s.desc}>{desc}</span>
        </span>
        <span className={s.mini}>{children}</span>
      </Link>
    </li>
  );
}

/**
 * Las cuatro herramientas, cada una con una miniatura que muestra lo que hace.
 * Las cifras vienen de la misma base que la tabla; lo demás es dibujo decorativo.
 */
export function CarrerasHerramientas({ duelo, retorno }: {
  duelo: readonly { nombre: string; sueldo: number }[];
  retorno: { nombre: string; meses: number } | null;
}) {
  const tope = Math.max(1, ...duelo.map((d) => d.sueldo));
  return (
    <section aria-labelledby="herramientas-titulo" className={vivo.seccion}>
      <TitularDoble id="herramientas-titulo" gris="antes de decidir.">
        Cuatro herramientas
      </TitularDoble>
      <ul className={s.mosaico}>
        <Herramienta href="/datos/carreras/comparar" titulo="Comparar carreras" desc="Hasta 3 carreras lado a lado." className={s.comparar}>
          <span className={s.duelo}>
            {duelo.map((d, i) => (
              <span key={d.nombre} className={s.rival}>
                <span>{d.nombre}</span>
                <b>{pesos(d.sueldo)}</b>
                <span className={s.pista}>
                  <i style={vars({ width: `${(d.sueldo / tope) * 100}%`, "--i": i })} />
                </span>
              </span>
            ))}
            <small>Sueldo bruto al 4.º año, universidades</small>
          </span>
        </Herramienta>

        <Herramienta href="/datos/carreras/test" titulo="Test por prioridades" desc="Ordena opciones según tus intereses y presupuesto." className={s.test}>
          <span className={s.prioridades} aria-hidden="true">
            {[["Ingreso al 4.º año", "40 %", 1], ["Empleabilidad", "40 %", 0], ["Menor duración", "20 %", -2]].map(
              ([nombre, peso, desde], i) => (
                <span key={nombre} style={vars({ "--desde": desde, "--i": i })}>
                  <b>{i + 1}</b>{nombre}<em>{peso}</em>
                </span>
              ),
            )}
          </span>
        </Herramienta>

        <Herramienta href="/datos/carreras/retorno" titulo="Calculadora de retorno" desc="Lo que cuesta estudiar vs. meses de sueldo." className={s.retorno}>
          {retorno ? (
            <span className={s.cuotas}>
              <span aria-hidden="true">
                {Array.from({ length: retorno.meses }, (_, i) => <i key={i} style={vars({ "--i": i })} />)}
              </span>
              <small>{retorno.nombre}: el arancel equivale a {retorno.meses} meses de sueldo</small>
            </span>
          ) : null}
        </Herramienta>

        <Herramienta href="/datos/carreras/puntaje-ponderado" titulo="Puntaje ponderado PAES" desc="Simula tu ponderación oficial PAES." className={s.paes}>
          <span className={s.medidor} aria-hidden="true">
            <svg viewBox="0 0 200 112">
              <path className={s.arco} d="M16 100a84 84 0 0 1 168 0" />
              <path className={s.avance} pathLength={1} d="M16 100a84 84 0 0 1 168 0" />
              <g className={s.aguja}><path d="M100 100 46 66" /></g>
              <circle cx="100" cy="100" r="8" />
            </svg>
            <span><span>NEM</span><span>Ranking</span><span>PAES</span></span>
          </span>
        </Herramienta>
      </ul>
    </section>
  );
}
