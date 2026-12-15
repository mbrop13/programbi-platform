import { PARAMETROS_CO } from "@/config/parametros-temporada/co";

export const SMMLV_CO = PARAMETROS_CO.smmlv.valor;
export const AUXILIO_CO = PARAMETROS_CO.auxilioTransporte.valor;
export const TOPE_AUXILIO_CO = SMMLV_CO * 2;
export const TOPE_FSP_CO = SMMLV_CO * 4;

export interface ResultadoNominaCo {
  salarioDevengado: number;
  horasExtras: number;
  aplicaAuxilio: boolean;
  auxilioTransporte: number;
  totalDevengado: number;
  ibc: number;
  saludEmpleado: number;
  pensionEmpleado: number;
  fspPct: number;
  fsp: number;
  totalDeducciones: number;
  netoPagar: number;
  provisionPrima: number;
  provisionCesantias: number;
  provisionIntereses: number;
  provisionVacaciones: number;
}

function fspTarifa(ibc: number): number {
  const sm = ibc / SMMLV_CO;
  if (sm < 4) return 0;
  if (sm < 16) return 0.01;
  if (sm < 17) return 0.012;
  if (sm < 18) return 0.014;
  if (sm < 19) return 0.016;
  if (sm < 20) return 0.018;
  return 0.02;
}

/**
 * Nómina mensual Colombia (mismas fórmulas que liquidacion-nomina-colombia-2026.xlsx).
 */
export function calcularNominaCo(input: {
  salarioMensual: number;
  diasTrabajados?: number;
  horasExtras?: number;
}): ResultadoNominaCo | null {
  const salario = Math.round(input.salarioMensual);
  const dias = Math.max(1, Math.min(30, Math.round(input.diasTrabajados ?? 30)));
  const extras = Math.max(0, Math.round(input.horasExtras ?? 0));
  if (!(salario > 0)) return null;

  const aplicaAuxilio = salario <= TOPE_AUXILIO_CO;
  const auxilioTransporte = aplicaAuxilio ? Math.round((AUXILIO_CO * dias) / 30) : 0;
  const salarioDevengado = Math.round((salario * dias) / 30);
  const totalDevengado = salarioDevengado + extras + auxilioTransporte;
  const ibc = salarioDevengado + extras;
  const saludEmpleado = Math.round(ibc * 0.04);
  const pensionEmpleado = Math.round(ibc * 0.04);
  const fspPct = fspTarifa(ibc);
  const fsp = fspPct > 0 ? Math.round(ibc * fspPct) : 0;
  const totalDeducciones = saludEmpleado + pensionEmpleado + fsp;
  const netoPagar = totalDevengado - totalDeducciones;

  const basePrestaciones = ibc + auxilioTransporte;
  const provisionPrima = Math.round(basePrestaciones / 12);
  const provisionCesantias = Math.round(basePrestaciones / 12);
  const provisionIntereses = Math.round(provisionCesantias * 0.12);
  const provisionVacaciones = Math.round(salarioDevengado / 24);

  return {
    salarioDevengado,
    horasExtras: extras,
    aplicaAuxilio,
    auxilioTransporte,
    totalDevengado,
    ibc,
    saludEmpleado,
    pensionEmpleado,
    fspPct,
    fsp,
    totalDeducciones,
    netoPagar,
    provisionPrima,
    provisionCesantias,
    provisionIntereses,
    provisionVacaciones,
  };
}
