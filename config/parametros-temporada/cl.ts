import type { ParametroOficial } from "./tipos";

export interface TramoIgcUta {
  desdeUta: number;
  hastaUta: number | null;
  factor: number;
  rebajaUta: number;
}

export const PARAMETROS_CL = {
  feriadoAnualDias: {
    valor: 15,
    vigenteDesde: "2003-01-01",
    fuenteUrl: "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    organismo: "Código del Trabajo Art. 67 (BCN)",
    estado: "oficial",
  },
  feriadoExtremoSurDias: {
    valor: 20,
    vigenteDesde: "2003-01-01",
    fuenteUrl: "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    organismo: "Código del Trabajo Art. 67 (Magallanes, Aysén, Palena)",
    estado: "oficial",
  },
  feriadoProgresivoBaseAnios: {
    valor: 10,
    vigenteDesde: "2003-01-01",
    fuenteUrl: "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    organismo: "Código del Trabajo Art. 68 (BCN)",
    estado: "oficial",
  },
  feriadoProgresivoCadaAnios: {
    valor: 3,
    vigenteDesde: "2003-01-01",
    fuenteUrl: "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    organismo: "Código del Trabajo Art. 68 (BCN)",
    estado: "oficial",
  },
  feriadoMensualFactor: {
    valor: 1.25,
    vigenteDesde: "2003-01-01",
    fuenteUrl: "https://www.dt.gob.cl",
    organismo: "Dirección del Trabajo (15 días / 12 meses)",
    estado: "oficial",
  },
  afcTrabajadorIndefinido: {
    valor: 0.006,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.afc.cl",
    organismo: "AFC / Superintendencia de Pensiones",
    estado: "oficial",
  },
  afcEmpleadorIndefinido: {
    valor: 0.024,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.afc.cl",
    organismo: "AFC / Superintendencia de Pensiones",
    estado: "oficial",
  },
  afcEmpleadorPlazoFijo: {
    valor: 0.03,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.afc.cl",
    organismo: "AFC / Superintendencia de Pensiones",
    estado: "oficial",
  },
  afcEmpleador11Anios: {
    valor: 0.008,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.afc.cl",
    organismo: "AFC / Superintendencia de Pensiones",
    estado: "oficial",
  },
  topeAfpUf: {
    valor: 90,
    vigenteDesde: "2026-02-01",
    fuenteUrl: "https://www.spensiones.cl",
    organismo: "Superintendencia de Pensiones",
    estado: "oficial",
  },
  topeAfcUf: {
    valor: 135.2,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.spensiones.cl",
    organismo: "Superintendencia de Pensiones",
    estado: "oficial",
  },
  utmDic2026: {
    valor: 72802,
    vigenteDesde: "2026-12-01",
    fuenteUrl: "https://www.sii.cl/valores_y_fechas/utm/utm2026.htm",
    organismo: "SII",
    estado: "oficial",
  },
  utaDic2026: {
    valor: 873624,
    vigenteDesde: "2026-12-01",
    fuenteUrl: "https://www.sii.cl/valores_y_fechas/utm/utm2026.htm",
    organismo: "SII (provisional para AT 2027)",
    estado: "provisional",
  },
  retencionHonorarios2026: {
    valor: 0.1525,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.sii.cl",
    organismo: "SII / Ley 21.133 (año comercial 2026)",
    estado: "oficial",
  },
  retencionHonorariosPorAnio: {
    valor: {
      2025: 0.145,
      2026: 0.1525,
      2027: 0.16,
      2028: 0.17,
    } as Record<2025 | 2026 | 2027 | 2028, number>,
    vigenteDesde: "2025-01-01",
    fuenteUrl: "https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html",
    organismo: "SII / Ley 21.133 (aumento gradual 2025–2028)",
    estado: "oficial",
  },
  ivaTasa: {
    valor: 0.19,
    vigenteDesde: "2003-10-01",
    fuenteUrl: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0572.htm",
    organismo: "SII / D.L. 825 (tasa general IVA 19 %)",
    estado: "oficial",
  },
  tramosIgcUta: {
    valor: [
      { desdeUta: 0, hastaUta: 13.5, factor: 0, rebajaUta: 0 },
      { desdeUta: 13.5, hastaUta: 30, factor: 0.04, rebajaUta: 0.54 },
      { desdeUta: 30, hastaUta: 50, factor: 0.08, rebajaUta: 1.74 },
      { desdeUta: 50, hastaUta: 70, factor: 0.135, rebajaUta: 4.49 },
      { desdeUta: 70, hastaUta: 90, factor: 0.23, rebajaUta: 11.14 },
      { desdeUta: 90, hastaUta: 120, factor: 0.304, rebajaUta: 17.8 },
      { desdeUta: 120, hastaUta: 310, factor: 0.35, rebajaUta: 23.32 },
      { desdeUta: 310, hastaUta: null, factor: 0.4, rebajaUta: 38.82 },
    ] satisfies TramoIgcUta[],
    vigenteDesde: "2026-12-01",
    fuenteUrl: "https://www.sii.cl",
    organismo: "SII (Ley sobre Impuesto a la Renta Art. 52)",
    estado: "provisional",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
