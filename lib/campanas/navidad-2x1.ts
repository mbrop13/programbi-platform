import { localSantiagoToUtcMs } from "./regalos-navidad";

// Esta promoción es independiente de la campaña de tarjetas de regalo.
export const codigoNavidad2x1 = "navidad_2x1_2026";
export const inicioNavidad2x1 = localSantiagoToUtcMs("2026-12-24T00:00:00");
export const cierreNavidad2x1 = localSantiagoToUtcMs("2026-12-26T00:00:00");

export function navidad2x1Activa(now = Date.now()) {
  return now >= inicioNavidad2x1 && now < cierreNavidad2x1;
}
