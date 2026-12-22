import { pesos } from "@/lib/datos/formato";
import { getAreaVisual } from "@/lib/datos/areas-visual";
import s from "./vivo/CarrerasAreas.module.css";

export interface AreaVisualCardProps {
  area: string;
  count: number;
  medianSalary?: number | null;
  /** Mayor sueldo mediano entre las áreas: fija el largo completo de la barra (escala desde 0). */
  max: number;
  active?: boolean;
  onClick: () => void;
}

/** Filtro por área como fila de un gráfico de barras: sueldo mediano desde 0. */
export function AreaVisualCard({ area, count, medianSalary, max, active = false, onClick }: AreaVisualCardProps) {
  const visual = getAreaVisual(area);
  const sueldo = typeof medianSalary === "number" && medianSalary > 0 ? medianSalary : null;
  const countLabel = `${count} ${count === 1 ? "carrera" : "carreras"}`;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${visual.nombre}: ${countLabel}${sueldo ? `, sueldo mediano ${pesos(sueldo)} al mes` : ""}`}
      title={visual.tagline}
      className={s.area}
    >
      <span className={s.nombre}>
        {visual.nombre}
        <small>{countLabel}</small>
      </span>
      <b>{sueldo ? pesos(sueldo) : "Sin dato"}</b>
      <span className={s.pista} aria-hidden="true">
        <i style={{ width: `${sueldo ? (sueldo / max) * 100 : 0}%` }} />
      </span>
    </button>
  );
}
