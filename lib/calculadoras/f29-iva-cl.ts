import { PARAMETROS_CL } from "@/config/parametros-temporada/cl";

export const TASA_IVA_CL = PARAMETROS_CL.ivaTasa.valor;

export interface ResultadoF29Cl {
  ivaDebito: number;
  ivaCredito: number;
  ivaNeto: number;
  ivaAPagar: number;
  remanenteSiguiente: number;
  ppm: number;
  totalEstimarPagar: number;
}

/**
 * Calculadora de IVA F29 y PPM en Chile (SII, IVA 19 %).
 */
export function calcularF29IvaCl(input: {
  ventasNetas: number;
  comprasNetas: number;
  remanenteAnterior?: number;
  tasaPpmPct?: number;
}): ResultadoF29Cl | null {
  const ventas = Math.max(0, Math.round(input.ventasNetas));
  const compras = Math.max(0, Math.round(input.comprasNetas));
  const remAnt = Math.max(0, Math.round(input.remanenteAnterior ?? 0));
  const ppmTasa = Math.max(0, input.tasaPpmPct ?? 0) / 100;
  if (!(ventas >= 0 && compras >= 0) || (ventas === 0 && compras === 0)) return null;

  const ivaDebito = Math.round(ventas * TASA_IVA_CL);
  const ivaCredito = Math.round(compras * TASA_IVA_CL) + remAnt;
  const ivaNeto = ivaDebito - ivaCredito;
  const ivaAPagar = ivaNeto > 0 ? ivaNeto : 0;
  const remanenteSiguiente = ivaNeto < 0 ? Math.abs(ivaNeto) : 0;
  const ppm = Math.round(ventas * ppmTasa);
  const totalEstimarPagar = ivaAPagar + ppm;

  return {
    ivaDebito,
    ivaCredito,
    ivaNeto,
    ivaAPagar,
    remanenteSiguiente,
    ppm,
    totalEstimarPagar,
  };
}
