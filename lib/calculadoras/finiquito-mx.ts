import { SALARIO_MINIMO_2026_MX } from "@/lib/datos-mx/parametros";

export type CausalFiniquitoMx = "renuncia" | "despido";

export const SM_GENERAL_MX = SALARIO_MINIMO_2026_MX.generalDiario;

export interface ResultadoFiniquitoMx {
  salarioDiario: number;
  topePrimaAntiguedad: number;
  salariosPendientes: number;
  aguinaldoProporcional: number;
  vacacionesPendientes: number;
  primaVacacional: number;
  subtotalFiniquito: number;
  indemnizacion90Dias: number;
  veinteDiasPorAnio: number;
  primaAntiguedad: number;
  subtotalLiquidacion: number;
  totalBruto: number;
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Finiquito y liquidación en México (LFT arts. 48, 50, 79, 80, 87, 162, 486).
 * Coincide exactamente con finiquito-liquidacion-mexico-2026.xlsx.
 */
export function calcularFiniquitoMx(input: {
  sueldoMensual: number;
  causal: CausalFiniquitoMx;
  aniosAntiguedad: number;
  diasTrabajadosAnio: number;
  diasPendientesPago: number;
  diasVacacionesPendientes: number;
}): ResultadoFiniquitoMx | null {
  const sueldo = r2(input.sueldoMensual);
  if (!(sueldo > 0)) return null;
  const anios = Math.max(0, Math.round(input.aniosAntiguedad));
  const diasAnio = Math.max(0, Math.min(365, Math.round(input.diasTrabajadosAnio)));
  const diasPend = Math.max(0, Math.round(input.diasPendientesPago));
  const diasVac = Math.max(0, r2(input.diasVacacionesPendientes));

  const salarioDiario = r2(sueldo / 30);
  const topePrimaAntiguedad = r2(Math.min(salarioDiario, SM_GENERAL_MX * 2));
  const salariosPendientes = r2(salarioDiario * diasPend);
  const aguinaldoProporcional = r2(salarioDiario * 15 * (diasAnio / 365));
  const vacacionesPendientes = r2(salarioDiario * diasVac);
  const primaVacacional = r2(vacacionesPendientes * 0.25);
  const subtotalFiniquito = r2(
    salariosPendientes + aguinaldoProporcional + vacacionesPendientes + primaVacacional
  );

  const esDespido = input.causal === "despido";
  const indemnizacion90Dias = esDespido ? r2(salarioDiario * 90) : 0;
  const veinteDiasPorAnio = esDespido ? r2(salarioDiario * 20 * anios) : 0;
  const primaAntiguedad =
    esDespido || anios >= 15 ? r2(topePrimaAntiguedad * 12 * anios) : 0;
  const subtotalLiquidacion = r2(indemnizacion90Dias + veinteDiasPorAnio + primaAntiguedad);

  return {
    salarioDiario,
    topePrimaAntiguedad,
    salariosPendientes,
    aguinaldoProporcional,
    vacacionesPendientes,
    primaVacacional,
    subtotalFiniquito,
    indemnizacion90Dias,
    veinteDiasPorAnio,
    primaAntiguedad,
    subtotalLiquidacion,
    totalBruto: r2(subtotalFiniquito + subtotalLiquidacion),
  };
}
