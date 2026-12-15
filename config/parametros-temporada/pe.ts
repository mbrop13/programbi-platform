import type { ParametroOficial } from "./tipos";

export const PARAMETROS_PE = {
  uit: {
    valor: 5500,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.sunat.gob.pe",
    organismo: "MEF / SUNAT",
    estado: "provisional",
    nota: "UIT 2026 (S/ 5.500); actualizar cuando el MEF publique el D.S. de la UIT 2027.",
  },
  umbralTrabajadoresUtilidades: {
    valor: 20,
    vigenteDesde: "1991-11-11",
    fuenteUrl: "https://www.gob.pe/mtpe",
    organismo: "Decreto Legislativo 892 Art. 2",
    estado: "oficial",
  },
  topeRemuneracionesUtilidades: {
    valor: 18,
    vigenteDesde: "1991-11-11",
    fuenteUrl: "https://www.gob.pe/mtpe",
    organismo: "Decreto Legislativo 892 Art. 2",
    estado: "oficial",
  },
  plazoDiasPagoUtilidades: {
    valor: 30,
    vigenteDesde: "1991-11-11",
    fuenteUrl: "https://www.gob.pe/mtpe",
    organismo: "Decreto Legislativo 892 Art. 6 (30 días naturales tras vencimiento DJ anual)",
    estado: "oficial",
  },
  porcentajesActividad: {
    valor: {
      pesqueras: 0.1,
      telecomunicaciones: 0.1,
      industriales: 0.1,
      agrarias2026: 0.075,
      agrarias2027: 0.1,
      mineras: 0.08,
      comercioYRestaurantes: 0.08,
      otrasActividades: 0.05,
    },
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.gob.pe/mtpe",
    organismo: "D.L. 892 Art. 2 y Ley 31110 (agrarias 7,5 % hasta 2026 y 10 % desde 2027)",
    estado: "oficial",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
