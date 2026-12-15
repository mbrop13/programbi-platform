import { PARAMETROS_PE } from "@/config/parametros-temporada/pe";

export const UIT_PE = PARAMETROS_PE.uit.valor;

export interface ResultadoRentaQuintaPe {
  rentaBrutaAnual: number;
  deduccion7Uit: number;
  rentaNetaAnual: number;
  tramos: { tramo: string; monto: number }[];
  impuestoAnual: number;
  divisor: number;
  retencionMes: number;
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function divisorReglamentario(mes: number): number {
  if (mes <= 3) return 12;
  if (mes === 4) return 9;
  if (mes <= 7) return 8;
  if (mes === 8) return 5;
  if (mes <= 11) return 4;
  return 1;
}

/**
 * Renta de 5.ª categoría Perú (Art. 46 y 53 LIR, Art. 40 RLIR).
 * Coincide con renta-quinta-categoria-peru-2026.xlsx.
 */
export function calcularRentaQuintaPe(input: {
  remuneracionMensual: number;
  sueldosAnuales?: number;
  otrosIngresos?: number;
  mesCalculo?: number;
  retencionesPrevias?: number;
}): ResultadoRentaQuintaPe | null {
  const mensual = r2(input.remuneracionMensual);
  if (!(mensual > 0)) return null;
  const sueldos = Math.max(12, Math.min(16, Math.round(input.sueldosAnuales ?? 14)));
  const otros = r2(Math.max(0, input.otrosIngresos ?? 0));
  const mes = Math.max(1, Math.min(12, Math.round(input.mesCalculo ?? 1)));
  const previas = r2(Math.max(0, input.retencionesPrevias ?? 0));

  const rentaBrutaAnual = r2(mensual * sueldos + otros);
  const deduccion7Uit = r2(UIT_PE * 7);
  const rentaNetaAnual = r2(Math.max(0, rentaBrutaAnual - deduccion7Uit));

  const t1 = r2(Math.min(rentaNetaAnual, 5 * UIT_PE) * 0.08);
  const t2 = r2(Math.max(0, Math.min(rentaNetaAnual, 20 * UIT_PE) - 5 * UIT_PE) * 0.14);
  const t3 = r2(Math.max(0, Math.min(rentaNetaAnual, 35 * UIT_PE) - 20 * UIT_PE) * 0.17);
  const t4 = r2(Math.max(0, Math.min(rentaNetaAnual, 45 * UIT_PE) - 35 * UIT_PE) * 0.2);
  const t5 = r2(Math.max(0, rentaNetaAnual - 45 * UIT_PE) * 0.3);

  const impuestoAnual = r2(t1 + t2 + t3 + t4 + t5);
  const divisor = divisorReglamentario(mes);
  const retencionMes = r2(Math.max(0, impuestoAnual - previas) / divisor);

  return {
    rentaBrutaAnual,
    deduccion7Uit,
    rentaNetaAnual,
    tramos: [
      { tramo: "Hasta 5 UIT (8 %)", monto: t1 },
      { tramo: "5 a 20 UIT (14 %)", monto: t2 },
      { tramo: "20 a 35 UIT (17 %)", monto: t3 },
      { tramo: "35 a 45 UIT (20 %)", monto: t4 },
      { tramo: "Más de 45 UIT (30 %)", monto: t5 },
    ],
    impuestoAnual,
    divisor,
    retencionMes,
  };
}
