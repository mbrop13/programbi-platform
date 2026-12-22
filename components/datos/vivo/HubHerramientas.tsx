import type { CSSProperties, ReactNode } from "react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { pesos } from "@/lib/datos/formato";
import { RUTA_DESEMPLEO } from "@/lib/datos/regiones";
import { TitularDoble } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./Hub.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const LISTA = [
  { href: "/datos/carreras/retorno", tema: "Carreras", titulo: "Calculadora de retorno", desc: "Cuánto cuesta estudiar y a cuántos sueldos equivale." },
  { href: "/datos/carreras/puntaje-ponderado", tema: "Carreras", titulo: "Puntaje ponderado PAES", desc: "Simula tu ponderación con las ponderaciones oficiales." },
  { href: `${RUTA_DESEMPLEO}#regiones`, tema: "Empleo", titulo: "Mapa del desempleo por región", desc: "Ubica tu región y compárala con el resto del país." },
  { href: `${RUTA_DESEMPLEO}/jovenes`, tema: "Empleo", titulo: "Empleo juvenil", desc: "Cómo les va a quienes tienen entre 15 y 29 años." },
  { href: "/datos/capacitacion", tema: "Empleo", titulo: "Capacitación SENCE", desc: "Participaciones en cursos con franquicia tributaria, por región." },
  { href: "/datos/carreras/tecnologia-y-datos", tema: "Carreras", titulo: "Tecnología y datos", desc: "Ranking de informática, redes y estadística." },
];

function Destacada({ href, titulo, desc, children }: { href: string; titulo: string; desc: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${vivo.bloque} ${s.destacada}`}>
      <span className={s.destacadaTitulo}>{titulo}</span>
      <span className={s.destacadaDesc}>{desc}</span>
      <span className={s.mini} aria-hidden="true">{children}</span>
    </Link>
  );
}

export function HubHerramientas({ ejemplos }: { ejemplos: { nombre: string; sueldo: number }[] }) {
  const tope = Math.max(...ejemplos.map((e) => e.sueldo));
  return (
    <section aria-labelledby="hub-herramientas" className={vivo.seccion}>
      <div className={s.encabezado}>
        <TitularDoble id="hub-herramientas" gris="Calculadoras, comparadores y mapas.">
          Herramientas para decidir
        </TitularDoble>
        <p>Todas funcionan en el navegador, sin crear cuenta.</p>
      </div>

      <div className={s.destacadas}>
        <Destacada href="/datos/carreras/comparar" titulo="Comparar carreras" desc="Hasta 3 carreras lado a lado: sueldo, empleabilidad y arancel.">
          <span className={s.comparador}>
            {ejemplos.map((e, i) => (
              <span key={e.nombre}>
                <span>{e.nombre}</span>
                <b>{pesos(e.sueldo)}</b>
                <i className={`${vivo.crecer} ${vivo.alVer}`} style={vars({ width: `${(e.sueldo / tope) * 100}%`, "--i": i })} />
              </span>
            ))}
            <small>Sueldo bruto al 4.º año, universidades</small>
          </span>
        </Destacada>

        <Destacada href="/datos/carreras/test" titulo="Test por prioridades" desc="5 preguntas sobre tus intereses y presupuesto, y un ranking a tu medida.">
          <span className={s.test}>
            <span className={s.pasosTest}>{[0, 1, 2, 3, 4].map((i) => <i key={i} style={vars({ "--i": i })} />)}</span>
            {[1, 2, 3].map((n) => (
              <span key={n} className={s.puesto} style={vars({ "--n": n })}>
                <b>{n}</b><i />
              </span>
            ))}
          </span>
        </Destacada>
      </div>

      <ul className={s.lista}>
        {LISTA.map((h) => (
          <li key={h.href}>
            <Link href={h.href}>
              <strong>{h.titulo}</strong>
              <span>{h.desc}</span>
              <small>{h.tema}</small>
            </Link>
          </li>
        ))}
      </ul>

      <p className={s.extras}>
        <Link href="/datos/codigo">Código abierto: replica los datos del INE con Python</Link>
        <Link href="/herramientas">Herramientas gratis: Excel, DAX, SQL y datasets</Link>
      </p>
    </section>
  );
}
