import type { CSSProperties } from "react";
import { getRankingCarreras, TIPO_ETIQUETAS, type TipoIesKey } from "@/lib/datos/carreras";
import { entero, pesos, pesosEje } from "@/lib/datos/formato";
import s from "./Ficha.module.css";

const COLUMNAS = 56;
const izquierda = (p: number) => ({ left: `${p}%` }) as CSSProperties;

/** Todas las carreras del mismo tipo como un histograma de puntos; la actual queda marcada. */
export function FichaTira({
  slug,
  nombre,
  tipo,
  posicion,
  total,
  mediana,
}: {
  slug: string;
  nombre: string;
  tipo: TipoIesKey;
  posicion: number;
  total: number;
  mediana: number | null;
}) {
  const filas = getRankingCarreras()
    .filter((r) => r.tipo === tipo && r.ing4 !== null)
    .map((r) => ({ slug: r.slug, v: r.ing4 as number }))
    .sort((a, b) => a.v - b.v);
  const actual = filas.find((f) => f.slug === slug);
  if (!actual) return null;

  const paso = 500_000;
  const desde = Math.floor(filas[0].v / paso) * paso;
  const hasta = Math.max(desde + paso, Math.ceil(filas[filas.length - 1].v / paso) * paso);
  const pct = (v: number) => ((v - desde) / (hasta - desde)) * 100;
  const columna = (v: number) => Math.min(COLUMNAS - 1, Math.floor((pct(v) / 100) * COLUMNAS));
  const centro = (c: number) => ((c + 0.5) / COLUMNAS) * 100;

  const altura = new Array<number>(COLUMNAS).fill(0);
  const puntos = filas.map((f) => {
    const c = columna(f.v);
    return { slug: f.slug, c, n: altura[c]++ };
  });
  const tope = Math.max(9, ...altura) + 1;
  const y = (n: number) => Math.round((100 - ((n + 0.5) / tope) * 100) * 10) / 10;
  const punto = (p: { c: number; n: number }) => `M${Math.round(centro(p.c) * 100) / 10} ${y(p.n)}h0`;

  const yo = puntos.find((p) => p.slug === slug)!;
  const x = centro(yo.c);
  const marcas: number[] = [];
  const salto = hasta - desde > 2_500_000 ? 1_000_000 : paso;
  for (let v = Math.ceil(desde / salto) * salto; v <= hasta; v += salto) marcas.push(v);

  const plural = TIPO_ETIQUETAS[tipo].plural.toLowerCase();

  return (
    <figure className={s.tira}>
      <figcaption className={s.tiraTitulo}>
        <strong>
          Puesto {entero(posicion)} de {entero(total)}
        </strong>{" "}
        <span>en {plural}, ordenadas por sueldo al 4.º año</span>
      </figcaption>
      <div className={s.tiraLienzo}>
        {marcas.map((m) => (
          <i key={m} className={s.tiraGuia} style={izquierda(pct(m))} aria-hidden="true" />
        ))}
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${nombre}: ${pesos(actual.v)} al 4.º año, puesto ${posicion} de ${total} carreras en ${plural}.`}
        >
          <path className={s.tiraPuntos} d={puntos.filter((p) => p.slug !== slug).map(punto).join("")} />
          <path className={s.tiraYo} d={punto(yo)} />
        </svg>
        <span
          className={s.tiraMarca}
          data-lado={x > 55 ? "izq" : "der"}
          style={{ ...izquierda(x), height: `${100 - y(yo.n)}%` } as CSSProperties}
          aria-hidden="true"
        >
          <b>{nombre}</b>
        </span>
      </div>
      <div className={s.tiraEje} aria-hidden="true">
        {marcas.map((m) => (
          <span key={m} style={izquierda(pct(m))}>
            {pesosEje(m)}
          </span>
        ))}
      </div>
      {mediana !== null ? (
        <p className={s.tiraNota}>
          Cada punto es una carrera. La mediana de {plural} es {pesos(mediana)}.
        </p>
      ) : null}
    </figure>
  );
}
