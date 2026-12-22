"use client";

import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/datos/EnlaceNavegacionDatos";
import { TIPO_ETIQUETAS } from "@/lib/datos/carreras-tipos";
import { entero, pesos, porcentaje } from "@/lib/datos/formato";
import type { EnjambreDatos } from "./enjambre";
import s from "./EnjambreCarreras.module.css";

const VISTAS = [
  { id: "sueldo", etiqueta: "Sueldo", ayuda: "Más a la derecha, mayor sueldo", ayudaMovil: "Más arriba, mayor sueldo" },
  { id: "empleo", etiqueta: "Sueldo y empleo", ayuda: "Arriba a la derecha: ganan más y encuentran trabajo antes", ayudaMovil: "Arriba a la derecha: más sueldo y más empleo" },
  { id: "area", etiqueta: "Por área", ayuda: "Cada fila es un área; más a la derecha, mayor sueldo", ayudaMovil: "Cada fila es un área; a la derecha, mayor sueldo" },
] as const;

const estilo = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * Cada punto es una carrera: posición = dato, tamaño = titulados, tono = quintil de sueldo.
 * Las posiciones vienen calculadas del servidor; cambiar de vista sólo cambia transform.
 */
export function EnjambreCarreras({ datos, inicial = 0 }: { datos: EnjambreDatos; inicial?: 0 | 1 | 2 }) {
  const [vista, setVista] = useState<number>(inicial);
  const [activo, setActivo] = useState(0);
  const fijado = useRef(false);
  const lienzo = useRef<HTMLDivElement>(null);
  const { puntos, areas } = datos;
  const p = puntos[activo];

  const elegir = (e: PointerEvent, fijar: boolean) => {
    if (!fijar && (fijado.current || e.pointerType === "touch")) return;
    const caja = lienzo.current?.getBoundingClientRect();
    if (!caja) return;
    const alto = window.matchMedia("(width < 700px)").matches ? 3 : 0;
    const x = e.clientX - caja.left;
    const y = e.clientY - caja.top;
    let mejor = -1;
    let dist = fijar ? 34 : 24;
    puntos.forEach((q, i) => {
      if (vista === 1 && q.emp1 === null) return;
      const [px, py] = q.pos[vista + alto];
      const d = Math.hypot((px / 100) * caja.width - x, (py / 100) * caja.height - y);
      if (d < dist) { dist = d; mejor = i; }
    });
    if (mejor >= 0) setActivo(mejor);
    if (fijar) fijado.current = mejor >= 0;
  };

  const mover = (paso: number) => {
    fijado.current = true;
    setActivo((i) => (i + paso + puntos.length) % puntos.length);
  };

  // Los puntos no dependen de la selección: se renderizan una sola vez.
  const nube = useMemo(() => puntos.map((q, i) => (
    <i
      key={q.slug} data-q={q.q} data-sin={q.emp1 === null || undefined}
      style={estilo({
        "--r": q.r, "--i": i,
        "--ax": q.pos[0][0], "--ay": q.pos[0][1], "--bx": q.pos[1][0], "--by": q.pos[1][1], "--cx": q.pos[2][0], "--cy": q.pos[2][1],
        "--dx": q.pos[3][0], "--dy": q.pos[3][1], "--ex": q.pos[4][0], "--ey": q.pos[4][1], "--fx": q.pos[5][0], "--fy": q.pos[5][1],
      })}
    />
  )), [puntos]);

  const v = VISTAS[vista];
  const guias = (marcas: { texto: string; pos: number }[], eje: "x" | "y", solo: "ancho" | "alto") =>
    marcas.map((m) => <span key={`${eje}${solo}${m.texto}`} className={s.guia} data-eje={eje} data-solo={solo} style={estilo({ "--p": m.pos })}>{m.texto}</span>);

  return (
    <div className={s.marco}>
      <div className={s.barra}>
        <div role="group" aria-label="Ordenar las carreras" className={s.modos}>
          {VISTAS.map((m, i) => (
            <button key={m.id} type="button" aria-pressed={vista === i} onClick={() => setVista(i)}>{m.etiqueta}</button>
          ))}
        </div>
        <p className={s.ayuda}><span>{v.ayuda}</span><span>{v.ayudaMovil}</span></p>
      </div>

      <div
        ref={lienzo} className={s.lienzo} data-vista={v.id} aria-hidden="true"
        onPointerMove={(e) => elegir(e, false)} onPointerDown={(e) => elegir(e, true)}
      >
        <div key={v.id} className={s.guias}>
          {vista === 0 && <>{guias(datos.sueldo.ancho, "x", "ancho")}{guias(datos.sueldo.alto, "y", "alto")}</>}
          {vista === 1 && <>{guias(datos.empleo.x, "x", "ancho")}{guias(datos.empleo.xAlto, "x", "alto")}{guias(datos.empleo.ancho, "y", "ancho")}{guias(datos.empleo.alto, "y", "alto")}</>}
          {vista === 2 && <>
            {guias(datos.area.ancho, "x", "ancho")}{guias(datos.area.alto, "x", "alto")}
            {areas.map((a) => <b key={a.nombre} style={estilo({ "--ya": a.ancho, "--yb": a.alto })}>{a.nombre}</b>)}
          </>}
        </div>
        <div className={s.nube}>{nube}</div>
        <div
          className={s.foco} data-lado={p.pos[vista][0] > 60 ? "izq" : "der"} data-lado-movil={p.pos[vista + 3][0] > 50 ? "izq" : "der"}
          style={estilo({ "--r": p.r, "--x": p.pos[vista][0], "--y": p.pos[vista][1], "--mx": p.pos[vista + 3][0], "--my": p.pos[vista + 3][1] })}
        >
          <span>{p.nombre}</span>
        </div>
      </div>

      <div className={s.ficha}>
        <div className={s.pasos}>
          <button type="button" onClick={() => mover(-1)} aria-label="Carrera con mayor sueldo que la actual"><ArrowLeft size={18} aria-hidden /></button>
          <button type="button" onClick={() => mover(1)} aria-label="Carrera con menor sueldo que la actual"><ArrowRight size={18} aria-hidden /></button>
        </div>
        <div className={s.nombre} aria-live="polite">
          <strong>{p.nombre}</strong>
          <span>{TIPO_ETIQUETAS[p.tipo].plural} · {p.area}</span>
        </div>
        <dl>
          <div><dt>Sueldo al 4.º año</dt><dd>{pesos(p.ing4)}</dd></div>
          <div><dt>Con empleo al 1.er año</dt><dd>{p.emp1 === null ? "Sin dato" : porcentaje(p.emp1)}</dd></div>
          <div><dt>Titulados</dt><dd>{p.titulados === null ? "Sin dato" : entero(p.titulados)}</dd></div>
        </dl>
        <Link href={`/datos/carreras/${p.slug}`} className={s.ver}>Ver ficha</Link>
      </div>
    </div>
  );
}
