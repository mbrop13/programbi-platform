import { PARAMETROS_UY } from "@/config/parametros-temporada/uy";

export type SituacionFonasaUy = "sin-carga" | "con-hijos" | "con-conyuge" | "con-hijos-y-conyuge";

export const BPC_UY = PARAMETROS_UY.bpc2026.valor;
export const TASA_BPS_UY = PARAMETROS_UY.montepioPersonal.valor;
export const TASA_FRL_UY = PARAMETROS_UY.frlPersonal.valor;

export interface ResultadoSueldoUy {
  sueldoNominal: number;
  aporteJubilatorio: number;
  fonasaTasa: number;
  fonasa: number;
  frl: number;
  irpf: number;
  totalDescuentos: number;
  sueldoLiquido: number;
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function tasaFonasaUy(sueldoNominal: number, situacion: SituacionFonasaUy): number {
  const umbral = PARAMETROS_UY.fonasaUmbralBpc.valor * BPC_UY;
  if (sueldoNominal <= umbral) {
    if (situacion === "con-conyuge" || situacion === "con-hijos-y-conyuge") return 0.05;
    return 0.03;
  }
  switch (situacion) {
    case "sin-carga":
      return 0.045;
    case "con-hijos":
      return 0.06;
    case "con-conyuge":
      return 0.065;
    case "con-hijos-y-conyuge":
      return 0.08;
  }
}

/**
 * Liquidación de sueldo Uruguay 2026 (BPS 15 %, FRL 0,10 %, FONASA, IRPF DGI por franjas en BPC = $6.864).
 */
export function calcularSueldoUy(input: {
  sueldoNominal: number;
  situacionFonasa: SituacionFonasaUy;
  hijosACargo?: number;
}): ResultadoSueldoUy | null {
  const nominal = r2(input.sueldoNominal);
  if (!(nominal > 0)) return null;

  const aporteJubilatorio = r2(nominal * TASA_BPS_UY);
  const fonasaTasa = tasaFonasaUy(nominal, input.situacionFonasa);
  const fonasa = r2(nominal * fonasaTasa);
  const frl = r2(nominal * TASA_FRL_UY);

  // IRPF Cat. II mensual: escala sobre renta nominal (incrementada 6 % si > 10 BPC según Art. 35 Ley 18.083)
  const franjas = PARAMETROS_UY.irpfFranjasBpc2026.valor;
  const baseIrpf = nominal > 10 * BPC_UY ? nominal * 1.06 : nominal;
  let irpfBruto = 0;
  for (const f of franjas) {
    const desde = f.desdeBpc * BPC_UY;
    const hasta = f.hastaBpc != null ? f.hastaBpc * BPC_UY : Infinity;
    if (baseIrpf > desde) {
      const gravado = Math.min(baseIrpf, hasta) - desde;
      irpfBruto += gravado * f.tasa;
    }
  }

  // Deducciones computables simplificadas: aportes personales (BPS+FONASA+FRL) + fictos por hijos (20/12 BPC/mes c/u) al 8 % (si renta > 15 BPC) o 10 %
  const hijos = Math.max(0, Math.round(input.hijosACargo ?? 0));
  const deduccionesBpc = aporteJubilatorio + fonasa + frl + hijos * ((20 / 12) * BPC_UY);
  const tasaDeduccion = nominal <= 15 * BPC_UY ? 0.1 : 0.08;
  const creditoDeducciones = deduccionesBpc * tasaDeduccion;
  const irpf = r2(Math.max(0, irpfBruto - creditoDeducciones));

  const totalDescuentos = r2(aporteJubilatorio + fonasa + frl + irpf);
  const sueldoLiquido = r2(nominal - totalDescuentos);

  return {
    sueldoNominal: nominal,
    aporteJubilatorio,
    fonasaTasa,
    fonasa,
    frl,
    irpf,
    totalDescuentos,
    sueldoLiquido,
  };
}
