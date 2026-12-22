import type { CSSProperties, ReactNode } from "react";
import { ANO_FINAL, ANO_PREVIO } from "@/lib/datos/carreras-tipos";
import { CifraViva } from "./Vivo";
import {
  anosDesdeSemestres,
  entero,
  pesos,
  porcentaje,
  semestres,
  variacionPorcentual,
} from "@/lib/datos/formato";
import s from "./Ficha.module.css";

const v = (o: Record<string, string | number>) => o as CSSProperties;
const RADIO = 4;

/** 100 puntos, uno por cada punto porcentual de empleabilidad. */
function Cien({ valor }: { valor: number }) {
  const llenos = Math.round(valor * 100);
  const camino = (desde: number, hasta: number) =>
    Array.from({ length: Math.max(0, hasta - desde) }, (_, k) => {
      const i = desde + k;
      return `M${(i % 20) * 12 + RADIO + 1} ${Math.floor(i / 20) * 12 + RADIO + 1}h0`;
    }).join("");
  return (
    <svg className={s.cien} viewBox="0 0 238 58" aria-hidden="true">
      <path d={camino(llenos, 100)} className={s.cienVacio} />
      <path d={camino(0, llenos)} className={s.cienLleno} />
    </svg>
  );
}

/** Cada bloque es un año; la marca señala la duración formal. */
function Anos({ real, formal }: { real: number; formal: number | null }) {
  const anos = real / 2;
  const total = Math.ceil(Math.max(anos, (formal ?? 0) / 2));
  return (
    <div className={s.anos} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} style={v({ "--lleno": Math.max(0, Math.min(1, anos - i)), "--i": i })} />
      ))}
      {formal !== null ? <span style={v({ "--p": `${(formal / 2 / total) * 100}%` })} /> : null}
    </div>
  );
}

function Cifra({ area, etiqueta, valor, nota, children }: {
  area: string;
  etiqueta: string;
  valor: string;
  nota: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={s.cifra} data-area={area}>
      <h3>{etiqueta}</h3>
      <p className={s.cifraValor}>
        <CifraViva texto={valor} />
      </p>
      <p className={s.cifraNota}>{nota}</p>
      {children}
    </div>
  );
}

export function FichaCifras({
  ing1,
  ing4,
  etiquetaPesos,
  yoy,
  emp1,
  emp2,
  durReal,
  durFormal,
  arancel,
  programas,
  instituciones,
}: {
  ing1: number | null;
  ing4: number | null;
  etiquetaPesos: string;
  yoy: number | null;
  emp1: number | null;
  emp2: number | null;
  durReal: number | null;
  durFormal: number | null;
  arancel: { min: number | null; med: number | null; max: number | null } | null;
  programas: number | null;
  instituciones: number | null;
}) {
  const mayor = Math.max(ing1 ?? 0, ing4 ?? 0) || 1;
  const { min = null, med = null, max = null } = arancel ?? {};
  const rango = min !== null && max !== null && med !== null && max > min;

  return (
    <section aria-label="Indicadores principales" className={s.cifras}>
      <Cifra
        area="sueldo"
        etiqueta="Sueldo bruto 4.º año"
        valor={pesos(ing4)}
        nota={
          <>
            {etiquetaPesos}
            {yoy !== null ? ` · ${ANO_PREVIO}→${ANO_FINAL}: ${variacionPorcentual(yoy)}` : ""}
          </>
        }
      >
        <dl className={s.duelo}>
          {[
            { t: "1.er año", n: ing1 },
            { t: "4.º año", n: ing4 },
          ].map((f, i) => (
            <div key={f.t}>
              <dt>{f.t}</dt>
              <dd>
                <span aria-hidden="true" style={v({ "--w": (f.n ?? 0) / mayor, "--i": i })} />
                <b>{pesos(f.n)}</b>
              </dd>
            </div>
          ))}
        </dl>
      </Cifra>

      <Cifra
        area="empleo"
        etiqueta="Empleabilidad 1.er año"
        valor={porcentaje(emp1)}
        nota={emp2 !== null ? `2.º año: ${porcentaje(emp2)}` : "Titulados con ingresos ≥ mínimo"}
      >
        {emp1 !== null ? <Cien valor={emp1} /> : null}
      </Cifra>

      <Cifra
        area="duracion"
        etiqueta="Duración real promedio"
        valor={durReal !== null ? anosDesdeSemestres(durReal) : "Sin dato"}
        nota={durFormal !== null ? `${semestres(durReal)} · formal ${semestres(durFormal)}` : durReal !== null ? semestres(durReal) : "No publicada para este tipo de institución"}
      >
        {durReal !== null ? <Anos real={durReal} formal={durFormal} /> : null}
      </Cifra>

      <Cifra
        area="arancel"
        etiqueta="Arancel anual mediano 2026"
        valor={pesos(med)}
        nota={
          programas !== null && instituciones !== null
            ? `${entero(programas)} programas · ${entero(instituciones)} inst.`
            : "Sin oferta 2026 publicada"
        }
      >
        {rango ? (
          <div className={s.rango}>
            <div aria-hidden="true">
              <i style={v({ "--p": `${((med - min) / (max - min)) * 100}%` })} />
            </div>
            <p>
              <span>Desde {pesos(min)}</span>
              <span>Hasta {pesos(max)}</span>
            </p>
          </div>
        ) : null}
      </Cifra>
    </section>
  );
}
