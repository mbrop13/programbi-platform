import { getSalarioMinimoCo } from "@/lib/datos-co/macro";
import type { ParametroOficial } from "./tipos";

export interface TramoArt383Uvt {
  desdeUvt: number;
  hastaUvt: number | null;
  tarifaPct: number;
  impuestoBaseUvt: number;
}

const smCo = getSalarioMinimoCo();

export const PARAMETROS_CO = {
  smmlv: {
    valor: smCo.smmlv_cop,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.mintrabajo.gov.co",
    organismo: "Ministerio del Trabajo",
    estado: "provisional",
    nota: "Vigente 2026 ($1.750.905); actualizar al publicarse decreto 2027.",
  },
  auxilioTransporte: {
    valor: smCo.auxilio_transporte_cop,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.mintrabajo.gov.co",
    organismo: "Ministerio del Trabajo",
    estado: "provisional",
  },
  uvt: {
    valor: 52374,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "DIAN (Resolución 000238 de 2025)",
    estado: "provisional",
    nota: "Proyecto de resolución UVT 2027 en $55.673; se mantiene UVT 2026 oficial hasta firma definitiva.",
  },
  limiteRentasExentasPct: {
    valor: 0.4,
    vigenteDesde: "2023-01-01",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "Estatuto Tributario Art. 336 (Ley 2277 de 2022)",
    estado: "oficial",
  },
  limiteRentasExentasUvtAnual: {
    valor: 1340,
    vigenteDesde: "2023-01-01",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "Estatuto Tributario Art. 336 (Ley 2277 de 2022)",
    estado: "oficial",
  },
  rentaExentaLaboralPct: {
    valor: 0.25,
    vigenteDesde: "2023-01-01",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "Estatuto Tributario Art. 206 num. 10",
    estado: "oficial",
  },
  rentaExentaLaboralTopeUvtAnual: {
    valor: 790,
    vigenteDesde: "2023-01-01",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "Estatuto Tributario Art. 206 num. 10 (Ley 2277 de 2022)",
    estado: "oficial",
  },
  tramosArt383Uvt: {
    valor: [
      { desdeUvt: 0, hastaUvt: 95, tarifaPct: 0, impuestoBaseUvt: 0 },
      { desdeUvt: 95, hastaUvt: 150, tarifaPct: 0.19, impuestoBaseUvt: 0 },
      { desdeUvt: 150, hastaUvt: 360, tarifaPct: 0.28, impuestoBaseUvt: 10 },
      { desdeUvt: 360, hastaUvt: 640, tarifaPct: 0.33, impuestoBaseUvt: 69 },
      { desdeUvt: 640, hastaUvt: 945, tarifaPct: 0.35, impuestoBaseUvt: 162 },
      { desdeUvt: 945, hastaUvt: 2300, tarifaPct: 0.37, impuestoBaseUvt: 268 },
      { desdeUvt: 2300, hastaUvt: null, tarifaPct: 0.39, impuestoBaseUvt: 770 },
    ] satisfies TramoArt383Uvt[],
    vigenteDesde: "2019-12-27",
    fuenteUrl: "https://www.dian.gov.co",
    organismo: "Estatuto Tributario Art. 383",
    estado: "oficial",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
