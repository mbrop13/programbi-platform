/**
 * Configuración única y reversible para captación en `/datos/carreras` (y `/pe`, `/co`).
 *
 * `LEAD_CARRERAS_ENABLED = false` apaga todo el bloque sin tocar el resto del sitio.
 */

export const LEAD_CARRERAS_ENABLED = true;

export interface CarrerasLeadConfig {
  courseInterest: string;
  courseName: string;
  guiaHref?: string;
  guiaLabel?: string;
}

/**
 * 8 fichas específicas de Chile incluidas en el experimento de captación.
 * Sumadas a `/datos/carreras`, `/datos/carreras/mejor-pagadas`,
 * `/datos/carreras/mas-empleabilidad`, `/pe/datos/carreras` y `/co/datos/carreras`
 * completan las 13 páginas definidas.
 */
export const CARRERAS_CL_CON_LEAD = new Set<string>([
  "medicina-veterinaria",
  "ingenieria-civil-en-minas",
  "tecnico-en-mineria",
  "tecnico-en-enfermeria",
  "medicina",
  "psicologia",
  "kinesiologia",
  "ingenieria-civil-en-computacion-e-informatica",
]);

const CONFIG_ANALISIS_DATOS: CarrerasLeadConfig = {
  courseInterest: "analisis-de-datos",
  courseName: "Análisis de Datos",
  guiaHref: "/guias/como-ser-analista-de-datos",
  guiaLabel: "Cómo ser analista de datos",
};

const CONFIG_MINERIA: CarrerasLeadConfig = {
  courseInterest: "analitica-mineria",
  courseName: "Analítica en Minería",
};

const CONFIG_EXCEL: CarrerasLeadConfig = {
  courseInterest: "excel",
  courseName: "Excel",
};

const CONFIG_MERCADO_FINANCIERO: CarrerasLeadConfig = {
  courseInterest: "mercado-financiero",
  courseName: "Mercado Financiero",
};

/**
 * Tabla única página / slug → curso asociado.
 */
export const CARRERAS_LEAD_MAP: Record<string, CarrerasLeadConfig> = {
  // Páginas generales / hubs
  "/datos/carreras": CONFIG_ANALISIS_DATOS,
  "/datos/carreras/mejor-pagadas": CONFIG_ANALISIS_DATOS,
  "/datos/carreras/mas-empleabilidad": CONFIG_ANALISIS_DATOS,
  "/pe/datos/carreras": CONFIG_ANALISIS_DATOS,
  "/co/datos/carreras": CONFIG_ANALISIS_DATOS,

  // Tecnología e informática y salud → analisis-de-datos
  "medicina-veterinaria": CONFIG_ANALISIS_DATOS,
  "tecnico-en-enfermeria": CONFIG_ANALISIS_DATOS,
  medicina: CONFIG_ANALISIS_DATOS,
  psicologia: CONFIG_ANALISIS_DATOS,
  kinesiologia: CONFIG_ANALISIS_DATOS,
  "ingenieria-civil-en-computacion-e-informatica": CONFIG_ANALISIS_DATOS,

  // Minería → analitica-mineria
  "ingenieria-civil-en-minas": CONFIG_MINERIA,
  "tecnico-en-mineria": CONFIG_MINERIA,

  // Administración, finanzas y comercio (disponible para futuras fichas)
  "ingenieria-comercial": CONFIG_EXCEL,
  "contador-auditor": CONFIG_EXCEL,
  "tecnico-en-administracion-de-empresas": CONFIG_EXCEL,
  "ingenieria-en-finanzas": CONFIG_MERCADO_FINANCIERO,
};

export function configLeadCarrera(key: string, area?: string): CarrerasLeadConfig {
  const exact = CARRERAS_LEAD_MAP[key];
  if (exact) return exact;

  const a = (area || "").toLowerCase();
  if (a.includes("miner")) return CONFIG_MINERIA;
  if (a.includes("finan")) return CONFIG_MERCADO_FINANCIERO;
  if (a.includes("administraci") || a.includes("comercio")) return CONFIG_EXCEL;
  return CONFIG_ANALISIS_DATOS;
}
