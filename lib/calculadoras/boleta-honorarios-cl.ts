import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";

export type AnioBoletaHonorariosCl = 2025 | 2026 | 2027 | 2028;
export type ModoBoletaHonorariosCl = "bruto-a-liquido" | "liquido-a-bruto";

export const TASAS_RETENCION_CL = PARAMETROS_CL.retencionHonorariosPorAnio.valor;

export interface ResultadoBoletaHonorariosCl {
  modo: ModoBoletaHonorariosCl;
  anio: AnioBoletaHonorariosCl;
  tasa: number;
  bruto: number;
  retencion: number;
  liquido: number;
  resumenLinea: string;
}

const CLP = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

/**
 * Calculadora de boleta de honorarios en Chile (Ley 21.133 / SII):
 * - Bruto -> Líquido: retencion = ROUND(bruto * tasa, 0), liquido = bruto - retencion.
 * - Líquido -> Bruto: bruto = ROUND(liquido / (1 - tasa), 0), retencion = bruto - liquido.
 */
export function calcularBoletaHonorariosCl(input: {
  modo: ModoBoletaHonorariosCl;
  monto: number;
  anio: AnioBoletaHonorariosCl;
}): ResultadoBoletaHonorariosCl | null {
  const monto = Math.round(input.monto);
  if (!(monto > 0) || !Number.isFinite(monto)) return null;
  const tasa = TASAS_RETENCION_CL[input.anio];
  if (tasa == null) return null;

  let bruto: number;
  let retencion: number;
  let liquido: number;

  if (input.modo === "bruto-a-liquido") {
    bruto = monto;
    retencion = Math.round(bruto * tasa);
    liquido = bruto - retencion;
  } else {
    liquido = monto;
    bruto = Math.round(liquido / (1 - tasa));
    retencion = bruto - liquido;
  }

  return {
    modo: input.modo,
    anio: input.anio,
    tasa,
    bruto,
    retencion,
    liquido,
    resumenLinea: `Boleta bruta de ${CLP.format(bruto)}: retención ${CLP.format(retencion)}, líquido ${CLP.format(liquido)}`,
  };
}
