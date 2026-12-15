import type { ParametroOficial } from "./tipos";

export const PARAMETROS_UY = {
  licenciaBaseDias: {
    valor: 20,
    vigenteDesde: "1958-12-23",
    fuenteUrl: "https://www.impo.com.uy/bases/leyes/12590-1958",
    organismo: "Ley 12.590 (IMPO)",
    estado: "oficial",
  },
  antiguedadPrimerExtraAnios: {
    valor: 5,
    vigenteDesde: "1958-12-23",
    fuenteUrl: "https://www.impo.com.uy/bases/leyes/12590-1958",
    organismo: "Ley 12.590 Art. 2 (IMPO)",
    estado: "oficial",
  },
  antiguedadCadaAnios: {
    valor: 4,
    vigenteDesde: "1958-12-23",
    fuenteUrl: "https://www.impo.com.uy/bases/leyes/12590-1958",
    organismo: "Ley 12.590 Art. 2 (IMPO)",
    estado: "oficial",
  },
  salarioVacacionalPctLiquido: {
    valor: 1,
    vigenteDesde: "1989-11-10",
    fuenteUrl: "https://www.impo.com.uy/bases/leyes/16101-1989",
    organismo: "Ley 16.101 (100 % del jornal líquido)",
    estado: "oficial",
  },
  montepioPersonal: {
    valor: 0.15,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.bps.gub.uy",
    organismo: "BPS (aporte jubilatorio personal)",
    estado: "oficial",
  },
  fonasaDefault: {
    valor: 0.045,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.bps.gub.uy",
    organismo: "BPS / FONASA (tasa base sobre 2,5 BPC sin hijos ni cónyuge)",
    estado: "oficial",
  },
  frlPersonal: {
    valor: 0.001,
    vigenteDesde: "2026-01-01",
    fuenteUrl: "https://www.bps.gub.uy",
    organismo: "BPS / FRL (0,1 %)",
    estado: "oficial",
  },
} satisfies Record<string, ParametroOficial<unknown>>;
