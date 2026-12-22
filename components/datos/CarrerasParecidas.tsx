import Link from "@/components/datos/EnlaceNavegacionDatos";
import type { CSSProperties } from "react";
import { TitularDoble } from "@/components/datos/vivo/Vivo";
import s from "@/components/datos/vivo/Ficha.module.css";
import { TIPO_ETIQUETAS, type RankingItem, type TipoIesKey } from "@/lib/datos/carreras-tipos";
import { pesos, porcentaje } from "@/lib/datos/formato";
import type { CarreraParecida } from "@/lib/datos/parecidas";

interface CarrerasParecidasProps {
  slugActual: string;
  nombreActual: string;
  tipoActual: TipoIesKey;
  similares: CarreraParecida[];
  menosAnos: CarreraParecida[];
  anteriorEnRanking: RankingItem | null;
  siguienteEnRanking: RankingItem | null;
  ing4Actual: number | null;
}

export function CarrerasParecidas({
  slugActual,
  nombreActual,
  tipoActual,
  similares,
  menosAnos,
  anteriorEnRanking,
  siguienteEnRanking,
  ing4Actual,
}: CarrerasParecidasProps) {
  const compararCon = similares.slice(0, 3);

  const mayor = Math.max(ing4Actual ?? 0, ...similares.map((c) => c.ing4 ?? 0)) || 1;
  const ancho = (n: number | null) => ({ "--w": (n ?? 0) / mayor }) as CSSProperties;
  const plural = TIPO_ETIQUETAS[tipoActual].plural.toLowerCase();

  return (
    <section aria-labelledby="parecidas-titulo">
      <div className={s.cabeza}>
        <TitularDoble id="parecidas-titulo" gris={"Sueldo al 4.º\u00a0año, lado a lado."}>
          Carreras parecidas por ingreso y área
        </TitularDoble>
        <p>Alternativas en {plural} con sueldos cercanos al 4.º año.</p>
      </div>

      {similares.length > 0 ? (
        <ul className={s.filas}>
          <li className={s.fila} data-actual="">
            <div>
              <h3>{nombreActual}</h3>
              <small>Esta carrera</small>
            </div>
            <em aria-hidden="true" style={ancho(ing4Actual)} />
            <strong>{pesos(ing4Actual)}</strong>
          </li>
          {similares.map((c) => (
            <li key={`${c.slug}-${c.tipo}`}>
              <Link href={`/datos/carreras/${c.slug}`} className={s.fila}>
                <div>
                  <h3>{c.nombre}</h3>
                  <small>
                    {[c.area, TIPO_ETIQUETAS[c.tipo].corto, `Emp. ${porcentaje(c.emp1)}`, ...c.diferencias].join(" · ")}
                  </small>
                </div>
                <em aria-hidden="true" style={ancho(c.ing4)} />
                <strong>{pesos(c.ing4)}</strong>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.nada}>No hay suficientes carreras comparables en este segmento.</p>
      )}

      {compararCon.length > 0 ? (
        <div className={s.frente}>
          <p>Comparar {nombreActual} frente a frente</p>
          {compararCon.map((c) => (
            <Link key={`cmp-${c.slug}`} href={`/datos/carreras/comparar?c=${encodeURIComponent(`${slugActual},${c.slug}`)}`}>
              vs. {c.nombre}
            </Link>
          ))}
        </div>
      ) : null}

      {menosAnos.length > 0 ? (
        <div className={s.menos}>
          <h3 className={s.subtitulo}>Sueldo similar en menos años reales</h3>
          <p className={s.cifraNota}>Opciones con ingreso al 4.º año dentro de ±10 % y menor duración promedio.</p>
          <ul>
            {menosAnos.map((c) => (
              <li key={`ma-${c.slug}-${c.tipo}`}>
                <Link href={`/datos/carreras/${c.slug}`}>
                  <b>{c.nombre}</b>
                  <strong>{pesos(c.ing4)}</strong>
                  <small>{[TIPO_ETIQUETAS[c.tipo].corto, ...c.diferencias].join(" · ")}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <nav aria-label={`Navegación en el ranking (${TIPO_ETIQUETAS[tipoActual].corto})`} className={s.ranking}>
        {anteriorEnRanking ? (
          <Link href={`/datos/carreras/${anteriorEnRanking.slug}`}>
            <small>Puesto superior</small>
            {anteriorEnRanking.nombre}
          </Link>
        ) : (
          <span>Primer lugar del ranking</span>
        )}
        {siguienteEnRanking ? (
          <Link href={`/datos/carreras/${siguienteEnRanking.slug}`}>
            <small>Puesto siguiente</small>
            {siguienteEnRanking.nombre}
          </Link>
        ) : (
          <span>Último lugar evaluado</span>
        )}
      </nav>
    </section>
  );
}
