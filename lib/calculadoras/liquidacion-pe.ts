export type RegimenPrevisionalPe = "AFP" | "ONP";
export type MotivoCesePe = "renuncia" | "despido-arbitrario";

export interface ResultadoLiquidacionPe {
  computableVacGratif: number;
  computableCts: number;
  ctsTrunca: number;
  gratifTrunca: number;
  bonifGratifTrunca: number;
  vacacionesTruncasBrutas: number;
  vacacionesVencidas: number;
  indemnizacionVacacional: number;
  descuentoPrevisional: number;
  indemnizacionDespido: number;
  totalNeto: number;
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Liquidación de beneficios sociales Perú (D.S. 001-97-TR, Ley 27735, D.L. 713, D.S. 003-97-TR).
 * Coincide con liquidacion-beneficios-sociales-peru-2026.xlsx.
 */
export function calcularLiquidacionPe(input: {
  basico: number;
  asignacionFamiliar?: number;
  ultimaGratificacion?: number;
  ctsMeses: number;
  ctsDias: number;
  gratifMeses: number;
  vacMeses: number;
  vacDias: number;
  vacVencidasDias?: number;
  indemnizacionVacDias?: number;
  regimenPrevisional: RegimenPrevisionalPe;
  tasaAfpTotal?: number;
  seguro: "ESSALUD" | "EPS";
  motivoCese: MotivoCesePe;
  aniosServicioDespido?: number;
}): ResultadoLiquidacionPe | null {
  const basico = r2(input.basico);
  if (!(basico > 0)) return null;
  const asig = r2(Math.max(0, input.asignacionFamiliar ?? 0));
  const ultGratif = r2(Math.max(0, input.ultimaGratificacion ?? 0));

  const computableVacGratif = r2(basico + asig);
  const computableCts = r2(computableVacGratif + ultGratif / 6);

  const ctsMeses = Math.max(0, Math.min(5, Math.round(input.ctsMeses)));
  const ctsDias = Math.max(0, Math.min(29, Math.round(input.ctsDias)));
  const gratifMeses = Math.max(0, Math.min(5, Math.round(input.gratifMeses)));
  const vacMeses = Math.max(0, Math.min(11, Math.round(input.vacMeses)));
  const vacDias = Math.max(0, Math.min(29, Math.round(input.vacDias)));
  const vacVencidasDias = Math.max(0, Math.round(input.vacVencidasDias ?? 0));
  const indemVacDias = Math.max(0, Math.round(input.indemnizacionVacDias ?? 0));

  const ctsTrunca = r2((computableCts / 12) * ctsMeses + (computableCts / 360) * ctsDias);
  const gratifTrunca = r2(computableVacGratif * (gratifMeses / 6));
  const bonifGratifTrunca = r2(gratifTrunca * (input.seguro === "EPS" ? 0.0675 : 0.09));

  const vacacionesTruncasBrutas = r2(
    (computableVacGratif / 12) * vacMeses + (computableVacGratif / 360) * vacDias
  );
  const vacacionesVencidas = r2((computableVacGratif / 30) * vacVencidasDias);
  const indemnizacionVacacional = r2((computableVacGratif / 30) * indemVacDias);

  const tasaPrev =
    input.regimenPrevisional === "ONP" ? 0.13 : Math.max(0.1, input.tasaAfpTotal ?? 0.1);
  const descuentoPrevisional = r2((vacacionesTruncasBrutas + vacacionesVencidas) * tasaPrev);

  const aniosDespido = Math.max(0, r2(input.aniosServicioDespido ?? 0));
  const indemnizacionDespido =
    input.motivoCese === "despido-arbitrario"
      ? r2(Math.min(computableVacGratif * 1.5 * aniosDespido, computableVacGratif * 12))
      : 0;

  const totalNeto = r2(
    ctsTrunca +
      gratifTrunca +
      bonifGratifTrunca +
      vacacionesTruncasBrutas +
      vacacionesVencidas +
      indemnizacionVacacional -
      descuentoPrevisional +
      indemnizacionDespido
  );

  return {
    computableVacGratif,
    computableCts,
    ctsTrunca,
    gratifTrunca,
    bonifGratifTrunca,
    vacacionesTruncasBrutas,
    vacacionesVencidas,
    indemnizacionVacacional,
    descuentoPrevisional,
    indemnizacionDespido,
    totalNeto,
  };
}
