export interface ResultadoAlquilerAr {
  variacionAcumuladaPct: number;
  nuevoAlquiler: number;
  aumentoPesos: number;
  proyeccion: { periodo: string; monto: number }[];
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Aumento de alquiler por IPC / índice pactado en Argentina (DNU 70/2023).
 * Toma variaciones mensuales ingresadas por el usuario (en %), sin serie inventada.
 */
export function calcularAlquilerIpcAr(input: {
  alquilerActual: number;
  variacionesMensualesPct: number[];
  frecuenciaMeses: 1 | 3 | 4 | 6 | 12;
  cantidadMesesProyeccion?: number;
}): ResultadoAlquilerAr | null {
  const actual = r2(input.alquilerActual);
  if (!(actual > 0) || input.variacionesMensualesPct.length === 0) return null;

  let factor = 1;
  for (const v of input.variacionesMensualesPct) {
    if (!Number.isFinite(v)) return null;
    factor *= 1 + v / 100;
  }

  const variacionAcumuladaPct = r2((factor - 1) * 100);
  const nuevoAlquiler = Math.round(actual * factor);
  const aumentoPesos = Math.round(nuevoAlquiler - actual);

  const meses = Math.max(1, Math.min(24, Math.round(input.cantidadMesesProyeccion ?? 12)));
  const periodos = Math.max(1, Math.ceil(meses / input.frecuenciaMeses));
  const proyeccion: { periodo: string; monto: number }[] = [];
  let monto = actual;
  for (let p = 1; p <= periodos; p++) {
    monto = Math.round(monto * factor);
    proyeccion.push({ periodo: `Ajuste ${p} (mes ${p * input.frecuenciaMeses})`, monto });
  }

  return {
    variacionAcumuladaPct,
    nuevoAlquiler,
    aumentoPesos,
    proyeccion,
  };
}
