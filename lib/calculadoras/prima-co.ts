import { PARAMETROS_CO } from "@/config/parametros-temporada/co";

export const SMMLV_PRIMA_CO = PARAMETROS_CO.smmlv.valor;
export const AUXILIO_PRIMA_CO = PARAMETROS_CO.auxilioTransporte.valor;

export interface ResultadoPrimaCo {
  aplicaAuxilio: boolean;
  auxilioIncluido: number;
  baseSalarial: number;
  diasSemestre: number;
  primaBruta: number;
}

/**
 * Prima de servicios Colombia (CST Art. 306).
 * Coincide con prima-de-servicios-colombia-2026.xlsx.
 */
export function calcularPrimaCo(input: {
  salarioMensual: number;
  diasSemestre: number;
}): ResultadoPrimaCo | null {
  const salario = Math.round(input.salarioMensual);
  const dias = Math.max(1, Math.min(180, Math.round(input.diasSemestre)));
  if (!(salario > 0)) return null;

  const aplicaAuxilio = salario <= SMMLV_PRIMA_CO * 2;
  const auxilioIncluido = aplicaAuxilio ? AUXILIO_PRIMA_CO : 0;
  const baseSalarial = salario + auxilioIncluido;
  const primaBruta = Math.round((baseSalarial * dias) / 360);

  return {
    aplicaAuxilio,
    auxilioIncluido,
    baseSalarial,
    diasSemestre: dias,
    primaBruta,
  };
}
