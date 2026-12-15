import { ajustarPorIpc } from "@/lib/datos/ipc";

export interface ResultadoReajusteSueldoCl {
  variacionAcumuladaPct: number;
  porcentajeAplicadoPct: number;
  nuevoSueldo: number;
  diferenciaMensual: number;
  diferenciaAnual: number;
  ipcInicio: number;
  ipcFin: number;
}

/**
 * Reajuste de sueldo por IPC Chile usando la serie oficial estática del INE (`lib/datos/ipc.ts`),
 * con soporte de tope o piso opcional en porcentaje.
 */
export function calcularReajusteSueldoIpcCl(input: {
  sueldoActual: number;
  mesInicio: string;
  mesFin: string;
  pisoPct?: number | null;
  topePct?: number | null;
}): ResultadoReajusteSueldoCl | null {
  const sueldo = Math.round(input.sueldoActual);
  if (!(sueldo > 0)) return null;
  const res = ajustarPorIpc(sueldo, input.mesInicio, input.mesFin);
  if (!res) return null;

  const variacionAcumuladaPct = ((res.ipcHasta - res.ipcDesde) / res.ipcDesde) * 100;
  let pctAplicado = variacionAcumuladaPct;
  if (input.pisoPct != null && Number.isFinite(input.pisoPct)) {
    pctAplicado = Math.max(pctAplicado, input.pisoPct);
  }
  if (input.topePct != null && Number.isFinite(input.topePct)) {
    pctAplicado = Math.min(pctAplicado, input.topePct);
  }

  const nuevoSueldo = Math.round(sueldo * (1 + pctAplicado / 100));
  const diferenciaMensual = nuevoSueldo - sueldo;

  return {
    variacionAcumuladaPct: Math.round(variacionAcumuladaPct * 100) / 100,
    porcentajeAplicadoPct: Math.round(pctAplicado * 100) / 100,
    nuevoSueldo,
    diferenciaMensual,
    diferenciaAnual: diferenciaMensual * 12,
    ipcInicio: res.ipcDesde,
    ipcFin: res.ipcHasta,
  };
}
