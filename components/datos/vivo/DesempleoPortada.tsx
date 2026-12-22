import type { CSSProperties, ReactNode } from "react";
import { CifraViva } from "./Vivo";
import vivo from "./vivo.module.css";
import s from "./DesempleoPortada.module.css";

/** 100 puntos: cada uno es 1 de cada 100 personas de la fuerza de trabajo. */
function Puntos({ valor, conNota }: { valor: number; conNota: boolean }) {
  return (
    <div className={s.puntos} role="img" aria-label={`${valor.toLocaleString("es-CL", { minimumFractionDigits: 1 })} de cada 100 puntos encendidos`} data-nota={conNota || undefined}>
      {Array.from({ length: 100 }, (_, i) => {
        const parte = Math.min(1, Math.max(0, valor - i));
        return <i key={i}>{parte > 0 && <b style={{ "--i": i, "--p": `${Math.round(parte * 100)}%` } as CSSProperties} />}</i>;
      })}
    </div>
  );
}

export function DesempleoPortada({ valor, texto, periodo, personas, nota, notaPersonas, children }: {
  /** Tasa sin redondear, tal como viene de la serie. */
  valor: number;
  texto: string;
  periodo: string;
  personas: string;
  nota?: "a" | "b";
  notaPersonas?: "a" | "b";
  children?: ReactNode;
}) {
  const redondeada = Math.round(valor * 10) / 10;
  return (
    <div className={`${vivo.bloque} ${s.escena}`}>
      <div>
        <Puntos valor={redondeada} conNota={Boolean(nota)} />
        <p className={s.leyenda}>Cada punto es 1 de cada 100 personas de la fuerza de trabajo. En verde, las que están desocupadas.</p>
      </div>
      <div className={s.lectura}>
        <p className={s.periodo}>{periodo}</p>
        <p className={s.valor} data-tasa-hero={valor}>
          <CifraViva texto={texto} />
          <span className={s.signo}> %</span>
          {nota && <sup aria-label={`Nota ${nota} de calidad`}>{nota}</sup>}
        </p>
        <p className={s.etiqueta}>Tasa de desocupación</p>
        <p className={s.personas}>
          <strong>{personas}</strong> personas desocupadas
          {notaPersonas && <sup aria-label={`Nota ${notaPersonas} de calidad`}>{notaPersonas}</sup>}
        </p>
        {nota && <p className={s.calidad}>Nota {nota}: estimación {nota === "a" ? "poco fiable" : "no fiable"} según el INE.</p>}
        {children}
      </div>
    </div>
  );
}
