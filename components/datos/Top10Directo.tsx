import type { CSSProperties } from "react";
import { TIPO_ETIQUETAS, type RankingItem } from "@/lib/datos/carreras-tipos";
import { pesos, porcentaje, puntos, variacionPorcentual } from "@/lib/datos/formato";
import { RankingArranque } from "./vivo/RankingArranque";
import { RankingEnlace } from "./vivo/RankingEnlace";
import s from "./vivo/Ranking.module.css";
import { CifraViva, ConTema } from "./vivo/Vivo";
import v from "./vivo/vivo.module.css";

export type Top10ColumnaTipo = "ing4" | "emp1" | "crec" | "empDelta" | "arancel";

const ETIQUETA_COLUMNA: Record<Top10ColumnaTipo, string> = {
  ing4: "Sueldo 4.º año",
  emp1: "Empleabilidad 1.er año",
  crec: "Var. real 5 años",
  empDelta: "Var. empleabilidad",
  arancel: "Arancel anual",
};

const CAMPO: Record<Top10ColumnaTipo, (r: RankingItem) => number | null> = {
  ing4: (r) => r.ing4,
  emp1: (r) => r.emp1,
  crec: (r) => r.yoy_real_4,
  empDelta: (r) => r.emp1_delta_2017,
  arancel: (r) => r.arancel_med,
};

const FORMATO: Record<Top10ColumnaTipo, (n: number) => string> = {
  ing4: pesos,
  emp1: porcentaje,
  crec: variacionPorcentual,
  empDelta: (n) => puntos(n),
  arancel: pesos,
};

const SECUNDARIAS = [
  { key: "ing4", label: "Sueldo 4.º año", corto: "Sueldo 4.º" },
  { key: "emp1", label: "Empleabilidad 1.er año", corto: "Empleo 1.er" },
  { key: "arancel", label: "Arancel anual", corto: "Arancel" },
] as const;

const vars = (o: Record<string, string | number>) => o as CSSProperties;
const hrefDe = (r: RankingItem) => `/datos/carreras/${r.slug}${r.tipo !== "u" ? `#tipo-${r.tipo}` : ""}`;

/** Posición de cada barra en una escala que siempre incluye el cero. */
function escalaDe(valores: (number | null)[], tipo: Top10ColumnaTipo | null) {
  const n = valores.filter((x): x is number => x !== null);
  const lo = Math.min(0, ...n);
  const hi = tipo === "emp1" ? 1 : Math.max(0, ...n);
  const rango = hi - lo || 1;
  const cero = (-lo / rango) * 100;
  return {
    conNegativos: lo < 0,
    max: hi,
    cero,
    barra(valor: number) {
      const ancho = (Math.abs(valor) / rango) * 100;
      return { left: `${(valor < 0 ? cero - ancho : cero).toFixed(2)}%`, width: `${ancho.toFixed(2)}%` };
    },
  };
}

export function Top10Directo({
  filas,
  fraseRespuesta,
  tipoColumna = "ing4",
  rankingSlug,
  medida,
  lideres,
  tituloLista,
}: {
  filas: RankingItem[];
  fraseRespuesta: string;
  tipoColumna?: Top10ColumnaTipo;
  rankingSlug: string;
  /** Cifra propia del ranking cuando no es un campo de la carrera (misma posición que `filas`). */
  medida?: { label: string; datos: { valor: number | null; texto: string }[] };
  /** Primer lugar de cada tipo de institución, cuando cada uno es un ranking aparte. */
  lideres?: RankingItem[];
  tituloLista?: string;
}) {
  const top10 = filas.slice(0, 10);
  const label = medida?.label ?? ETIQUETA_COLUMNA[tipoColumna];
  const datos = top10.map((r, i) => {
    if (medida) return medida.datos[i];
    const valor = CAMPO[tipoColumna](r);
    return { valor, texto: valor === null ? "Sin dato" : FORMATO[tipoColumna](valor) };
  });
  const escala = escalaDe(datos.map((d) => d.valor), medida ? null : tipoColumna);
  const secundarias = SECUNDARIAS.filter((c) => medida || c.key !== tipoColumna);
  const escalaLideres = lideres ? escalaDe(lideres.map((r) => r.ing4), null) : null;

  return (
    <ConTema tema="carreras">
      <section aria-labelledby="top10-directo-titulo" className={`${v.bloque} ${s.carrera}`}>
        <RankingArranque />
        <div className={s.cabeza}>
          <h2 id="top10-directo-titulo" className={s.encabeza}>
            Respuesta directa: <span className={v.gris}>Top 10</span>
          </h2>
          <p className={s.frase}>{fraseRespuesta}</p>
        </div>

        {lideres && escalaLideres ? (
          <div className={s.lideres}>
            <h3 className={s.subtitulo}>El primer lugar de cada tipo de institución</h3>
            <ol>
              {lideres.map((r, i) => (
                <li key={r.tipo} data-carrera style={vars({ "--i": i })}>
                  <p className={s.liderTipo}>N.º 1 en {TIPO_ETIQUETAS[r.tipo].plural}</p>
                  <RankingEnlace href={hrefDe(r)} className={s.enlace} ranking={rankingSlug} slug={r.slug} posicion={1} tipo={r.tipo}>
                    {r.nombre}
                  </RankingEnlace>
                  <p className={s.liderCifra}>
                    {r.ing4 === null ? "Sin dato" : <CifraViva texto={pesos(r.ing4)} />}
                  </p>
                  <div className={s.pista} aria-hidden="true">
                    {r.ing4 !== null ? <span className={s.relleno} style={escalaLideres.barra(r.ing4)} /> : null}
                  </div>
                  <p className={s.liderApoyo}>
                    Sueldo al 4.º año. Empleabilidad 1.er año: {r.emp1 === null ? "Sin dato" : porcentaje(r.emp1)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {top10.length === 0 ? (
          <p className={s.vacio}>No hay carreras con datos disponibles para este criterio en la edición vigente.</p>
        ) : (
          <>
            {tituloLista ? <h3 className={s.subtitulo}>{tituloLista}</h3> : null}
            <table role="table" className={s.tabla} style={vars({ "--sec": secundarias.length })}>
              <caption className="sr-only">Top {top10.length} ordenado por {label.toLowerCase()}</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">#</th>
                  <th role="columnheader" scope="col">Carrera y {label.toLowerCase()}</th>
                  {secundarias.map((c) => (
                    <th role="columnheader" scope="col" key={c.key}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {top10.map((r, i) => {
                  const { valor, texto } = datos[i];
                  return (
                    <tr role="row" key={`${r.slug}-${r.tipo}`} data-carrera data-nivel={i === 0 ? 1 : i < 3 ? 2 : 3} style={vars({ "--i": i })}>
                      <td role="cell" className={s.puesto}>{i + 1}</td>
                      <td role="cell" className={s.principal}>
                        <div className={s.linea}>
                          <div className={s.quien}>
                            <RankingEnlace href={hrefDe(r)} className={s.enlace} ranking={rankingSlug} slug={r.slug} posicion={i + 1} tipo={r.tipo}>
                              {r.nombre}
                            </RankingEnlace>
                            <span className={s.meta}>{TIPO_ETIQUETAS[r.tipo].corto} · {r.area}</span>
                          </div>
                          <span className={s.valor}>
                            {valor === null ? texto : <CifraViva texto={texto} />}
                          </span>
                        </div>
                        <div className={s.pista} aria-hidden="true" data-divergente={escala.conNegativos || undefined}>
                          {valor !== null ? (
                            <span className={s.relleno} data-neg={valor < 0 || undefined} style={escala.barra(valor)} />
                          ) : null}
                          {escala.conNegativos ? <i className={s.cero} style={{ left: `${escala.cero}%` }} /> : null}
                        </div>
                      </td>
                      {secundarias.map((c) => (
                        <td role="cell" key={c.key} className={s.dato} data-l={c.corto}>
                          {r[c.key === "arancel" ? "arancel_med" : c.key] === null
                            ? "Sin dato"
                            : FORMATO[c.key](r[c.key === "arancel" ? "arancel_med" : c.key] as number)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className={s.escala}>
              {escala.conNegativos
                ? "La línea negra es el cero: cada barra mide la caída desde ahí."
                : !medida && tipoColumna === "emp1"
                  ? "Barras desde cero. El ancho completo equivale a 100 %."
                  : tipoColumna === "arancel"
                    ? "Barras desde cero: la más corta es el arancel más bajo."
                    : "Barras desde cero, en la misma escala."}{" "}
              Cifras oficiales SIES.
            </p>
          </>
        )}
      </section>
    </ConTema>
  );
}
