import type { ParametroOficial } from "./tipos";

export interface TramoVacacionesAr {
  desdeAnios: number;
  hastaAniosIncl: number | null;
  diasCorridos: number;
}

export const PARAMETROS_AR = {
  escalaVacaciones: {
    valor: [
      { desdeAnios: 0, hastaAniosIncl: 5, diasCorridos: 14 },
      { desdeAnios: 5, hastaAniosIncl: 10, diasCorridos: 21 },
      { desdeAnios: 10, hastaAniosIncl: 20, diasCorridos: 28 },
      { desdeAnios: 20, hastaAniosIncl: null, diasCorridos: 35 },
    ] satisfies TramoVacacionesAr[],
    vigenteDesde: "1976-05-21",
    fuenteUrl: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
    organismo: "Ley de Contrato de Trabajo 20.744 Art. 150",
    estado: "oficial",
  },
  divisorVacaciones: {
    valor: 25,
    vigenteDesde: "1976-05-21",
    fuenteUrl: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
    organismo: "Ley de Contrato de Trabajo 20.744 Art. 155",
    estado: "oficial",
  },
  divisorMes: {
    valor: 30,
    vigenteDesde: "1976-05-21",
    fuenteUrl: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
    organismo: "Práctica laboral general",
    estado: "oficial",
  },
  proporcionalCadaDias: {
    valor: 20,
    vigenteDesde: "1976-05-21",
    fuenteUrl: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm",
    organismo: "Ley de Contrato de Trabajo 20.744 Art. 151 y 153",
    estado: "oficial",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
