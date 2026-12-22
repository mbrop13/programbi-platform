import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Arranque } from "./Arranque";
import geometria from "./mapa-mini.json";
import s from "./vivo.module.css";

export type Tema = "carreras" | "ipc" | "empleo";
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Contenedor que fija el color del observatorio (--tono, --tono-tinta, --tono-suave). */
export function ConTema({ tema, className, children }: { tema: Tema; className?: string; children: ReactNode }) {
  return <div data-tema={tema} className={cn(s.tema, className)}>{children}<Arranque /></div>;
}

/** Titular de sección en dos tonos: la afirmación en tinta y su continuación en gris. */
export function TitularDoble({ id, children, gris }: { id?: string; children: ReactNode; gris?: ReactNode }) {
  return <h2 id={id} className={s.titular2}>{children}{gris ? <> <span className={s.gris}>{gris}</span></> : null}</h2>;
}

const trazo = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SIMBOLOS = {
  barras: <svg viewBox="0 0 24 24" color="#3442de"><path {...trazo} strokeWidth={4.4} d="M5 19v-5M12 19V9M19 19V4" /></svg>,
  curva: <svg viewBox="0 0 24 24" color="#e8590c"><path {...trazo} d="M3 18c5 0 5-7 9-7s4-6 9-7" /><circle cx="21" cy="4" r="2.6" fill="currentColor" /></svg>,
  puntos: <svg viewBox="0 0 24 24" fill="#3442de"><circle cx="6" cy="16" r="3.6" /><circle cx="14.5" cy="18" r="2.4" opacity=".55" /><circle cx="12" cy="9" r="2.8" opacity=".75" /><circle cx="19" cy="6" r="3.9" /></svg>,
  chile: <svg viewBox="0 0 24 24" color="#0e7a55"><path {...trazo} strokeWidth={4.2} d="M14.5 2.5c.4 4-1.6 6-1.3 9.500s-2 5.500-.8 9.500" /></svg>,
  anillo: <svg viewBox="0 0 24 24" color="#0e7a55"><circle cx="12" cy="12" r="8.200" {...trazo} strokeWidth={4.4} opacity=".22" /><path {...trazo} strokeWidth={4.4} d="M12 3.800a8.200 8.200 0 0 1 8.200 8.200" /></svg>,
  peso: <svg viewBox="0 0 24 24" color="#e8590c"><path {...trazo} d="M17 7.500C16 5.700 14.200 5 12 5c-2.800 0-4.800 1.200-4.800 3.400 0 4.900 9.900 2.300 9.900 7.200 0 2.200-2.200 3.400-5.100 3.400-2.400 0-4.400-.8-5.300-2.700M12 2.200v19.600" /></svg>,
} satisfies Record<string, ReactNode>;
export type Simbolo = keyof typeof SIMBOLOS;

/** Símbolo vivo dentro de un titular. El primero es el que queda visible al terminar. */
export function Reel({ simbolos, fila = 0 }: { simbolos: readonly [Simbolo, Simbolo, Simbolo]; fila?: number }) {
  return (
    <span aria-hidden="true" className={s.reel} style={vars({ "--fila": fila })}>
      {simbolos.map((nombre, k) => <span key={nombre} style={vars({ "--k": k })}>{SIMBOLOS[nombre]}</span>)}
    </span>
  );
}

const PREVIOS = "0\n1\n2\n3\n4\n5\n6\n7\n8";
/** Cifra cuyos dígitos ruedan hasta su valor. Recibe el texto ya formateado; sin JavaScript. */
export function CifraViva({ texto, alVer = false, className }: { texto: string; alVer?: boolean; className?: string }) {
  return (
    <span className={cn(s.cifra, alVer && s.alVer, className)}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {[...texto].map((c, i) => {
          const n = Number(c);
          if (!/\d/.test(c)) return <span key={i}>{c}</span>;
          return (
            <span key={i} className={s.digito} style={vars({ "--i": i, "--n": n })}>
              <span data-antes={PREVIOS.slice(0, Math.max(0, n * 2 - 1))}>{c}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

export const RAMPAS: Record<Tema, readonly string[]> = {
  carreras: ["#c3caff", "#949ffb", "#6271f0", "#3442de", "#1d2794"],
  ipc: ["#ffd2b3", "#ffac78", "#f9803f", "#d9540d", "#8f3305"],
  empleo: ["#bfe6d4", "#86cbae", "#44a581", "#0e7a55", "#07432f"],
};

export type ValorRegion = { slug: string; nombre: string; valor: number | null };

/** Mapa de Chile por región, de norte a sur. En horizontal el norte queda a la izquierda. */
export function MapaChile({ regiones, formato, hrefDe, etiqueta, tema = "empleo", orientacion = "vertical", resaltar, className }: {
  regiones: readonly ValorRegion[];
  formato: (valor: number) => string;
  hrefDe: (slug: string) => string;
  etiqueta: string;
  tema?: Tema;
  orientacion?: "vertical" | "horizontal";
  resaltar?: string;
  className?: string;
}) {
  const valores = regiones.flatMap((r) => (r.valor === null ? [] : [r.valor]));
  const min = Math.min(...valores);
  const rango = Math.max(...valores) - min || 1;
  const rampa = RAMPAS[tema];
  const horizontal = orientacion === "horizontal";
  const orden = Object.keys(geometria.paths);
  return (
    <svg
      viewBox={horizontal ? `0 0 ${geometria.alto} ${geometria.ancho}` : `0 0 ${geometria.ancho} ${geometria.alto}`}
      role="group" aria-label={etiqueta} className={cn(s.mapa, className)}
    >
      <g transform={horizontal ? `translate(0 ${geometria.ancho}) rotate(-90)` : undefined}>
        {regiones.map((r) => {
          const d = geometria.paths[r.slug as keyof typeof geometria.paths];
          if (!d) return null;
          const texto = `${r.nombre}: ${r.valor === null ? "sin dato" : formato(r.valor)}`;
          const relleno = resaltar && resaltar !== r.slug ? "#dcdde1" : r.valor === null ? "#dcdde1"
            : rampa[Math.min(rampa.length - 1, Math.floor(((r.valor - min) / rango) * rampa.length))];
          return (
            <a key={r.slug} href={hrefDe(r.slug)} aria-label={texto} style={vars({ "--i": orden.indexOf(r.slug) })}>
              <title>{texto}</title>
              <path d={d} fill={relleno} fillRule="evenodd" stroke="#f5f5f6" strokeWidth="2.500" />
            </a>
          );
        })}
      </g>
    </svg>
  );
}
