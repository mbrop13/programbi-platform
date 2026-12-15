import { getParametrosLaboralesMx } from "@/lib/datos-mx/parametros";
import type { ParametroOficial } from "./tipos";

const mxBase = getParametrosLaboralesMx();

export interface TramoIsrAnualMx {
  limiteInferior: number;
  limiteSuperior: number | null;
  cuotaFija: number;
  porcentajeExcedente: number;
}

/**
 * Tarifa anual ejercicio 2026 (Anexo 8 RMF 2026 = 12 × tarifa mensual Art. 96).
 * Se usa para la declaración anual de personas físicas que se presenta en abril de 2027.
 */
const TARIFA_ANUAL_2026: TramoIsrAnualMx[] = mxBase.isrArt96Mensual.tramos.map((t, idx) => ({
  limiteInferior: idx === 0 ? 0.01 : Number((t.limiteInferior * 12 - 0.11).toFixed(2)),
  limiteSuperior: t.limiteSuperior === null ? null : Number((t.limiteSuperior * 12).toFixed(2)),
  cuotaFija: Number((t.cuotaFija * 12).toFixed(2)),
  porcentajeExcedente: t.porcentajeExcedente,
}));

export const PARAMETROS_MX = {
  umaDiaria2026: {
    valor: mxBase.uma.diaria,
    vigenteDesde: mxBase.uma.vigenciaInicio,
    fuenteUrl: "https://www.inegi.org.mx/temas/uma/",
    organismo: "INEGI (ejercicio fiscal 2026; vigente hasta 31-01-2027)",
    estado: "oficial",
  },
  umaAnual2026: {
    valor: mxBase.uma.anual,
    vigenteDesde: mxBase.uma.vigenciaInicio,
    fuenteUrl: "https://www.inegi.org.mx/temas/uma/",
    organismo: "INEGI (ejercicio fiscal 2026)",
    estado: "oficial",
  },
  topeDeduccionesUmas: {
    valor: 5,
    vigenteDesde: "2016-01-01",
    fuenteUrl: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf",
    organismo: "Ley del ISR Art. 151 último párrafo",
    estado: "oficial",
  },
  topeDeduccionesPctIngresos: {
    valor: 0.15,
    vigenteDesde: "2016-01-01",
    fuenteUrl: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf",
    organismo: "Ley del ISR Art. 151 último párrafo",
    estado: "oficial",
  },
  salarioMinimoGeneral2026: {
    valor: mxBase.salarioMinimo.generalDiario,
    vigenteDesde: mxBase.salarioMinimo.vigenciaInicio,
    fuenteUrl: "https://www.gob.mx/conasami",
    organismo: "CONASAMI",
    estado: "provisional",
  },
  isrArt152Anual2026: {
    valor: TARIFA_ANUAL_2026,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.sat.gob.mx",
    organismo: "SAT — Anexo 8 RMF 2026 (ejercicio 2026)",
    estado: "oficial",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
