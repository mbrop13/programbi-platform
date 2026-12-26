import { localSantiagoToUtcMs } from "./regalos-navidad";
import { codigoNavidad2x1 } from "./navidad-2x1";

export const codigoFinAno2x1 = "fin_ano_2x1_2026";
export const inicioFinAno2x1 = localSantiagoToUtcMs("2026-12-26T00:00:00");
export const cierreFinAno2x1 = localSantiagoToUtcMs("2027-01-01T00:00:00");

export function finAno2x1Activa(now = Date.now()) {
  return now >= inicioFinAno2x1 && now < cierreFinAno2x1;
}

// Las confirmaciones y devoluciones pueden llegar después de cerrar la campaña.
export function esCampana2x1(code: unknown) {
  return code === codigoFinAno2x1 || code === codigoNavidad2x1;
}
