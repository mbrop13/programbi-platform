import type { EnlaceCurso } from "./tipos";

/**
 * Landings y guías publicadas que amplían la ficha de Power BI en Chile.
 * Solo rutas que ya existen en el repo (verificadas con 200 en el smoke).
 */
export const ENLACES_POWER_BI: EnlaceCurso[] = [
  { href: "/plantillas/dashboard-ventas-power-bi", label: "Plantilla dashboard de ventas Power BI gratis" },
  { href: "/plantillas", label: "Plantillas Power BI y medidas DAX gratis" },
  { href: "/simulador-pl-300", label: "Simulador gratuito examen PL-300" },
  { href: "/herramientas/excel-a-dax", label: "Conversor de fórmulas Excel a DAX" },
  { href: "/power-bi-para-finanzas", label: "Power BI para finanzas" },
  { href: "/power-bi-mineria-chile", label: "Power BI para minería" },
  { href: "/guias/mejores-cursos-power-bi-chile-2026", label: "Mejores cursos de Power BI en Chile (2026)" },
  { href: "/guias/dashboard-de-ventas-en-power-bi-paso-a-paso", label: "Guía: dashboard de ventas en Power BI" },
  { href: "/guias/power-bi-mineria-dashboard-oee", label: "Guía: dashboard OEE de minería en Power BI" },
  { href: "/versus/alternativa-a-platzi-en-vivo", label: "Alternativa a Platzi en vivo" },
  { href: "/profesores", label: "Equipo docente de ProgramBI" },
  { href: "/empresas", label: "Capacitación para empresas" },
];
