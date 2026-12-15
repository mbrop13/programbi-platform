export type SeguroSaludPe = "ESSALUD" | "EPS";
export type RegimenLaboralPe = "general" | "pequena" | "micro";

export interface ResultadoGratificacionPe {
  remuneracionComputable: number;
  mesesCompletos: number;
  regimen: RegimenLaboralPe;
  factorRegimen: number;
  gratificacionBruta: number;
  bonificacionPct: number;
  bonificacionExtraordinaria: number;
  totalRecibir: number;
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Gratificación Perú (Ley 27735, Ley 30334 y TUO Ley MYPE D.S. 013-2013-PRODUCE).
 * Coincide con gratificacion-peru-2026.xlsx.
 */
export function calcularGratificacionPe(input: {
  basico: number;
  asignacionFamiliar?: number;
  promedioVariables?: number;
  mesesCompletos: number;
  seguro: SeguroSaludPe;
  regimen?: RegimenLaboralPe;
}): ResultadoGratificacionPe | null {
  const basico = r2(input.basico);
  const asig = r2(Math.max(0, input.asignacionFamiliar ?? 0));
  const vars = r2(Math.max(0, input.promedioVariables ?? 0));
  const meses = Math.max(1, Math.min(6, Math.round(input.mesesCompletos)));
  const regimen = input.regimen ?? "general";
  if (!(basico > 0)) return null;

  const factorRegimen = regimen === "general" ? 1 : regimen === "pequena" ? 0.5 : 0;
  const remuneracionComputable = r2(basico + asig + vars);
  const gratificacionBruta = r2(remuneracionComputable * (meses / 6) * factorRegimen);
  const bonificacionPct = input.seguro === "EPS" ? 0.0675 : 0.09;
  const bonificacionExtraordinaria = r2(gratificacionBruta * bonificacionPct);
  const totalRecibir = r2(gratificacionBruta + bonificacionExtraordinaria);

  return {
    remuneracionComputable,
    mesesCompletos: meses,
    regimen,
    factorRegimen,
    gratificacionBruta,
    bonificacionPct,
    bonificacionExtraordinaria,
    totalRecibir,
  };
}
