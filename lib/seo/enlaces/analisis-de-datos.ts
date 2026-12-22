import type { EnlaceCurso } from "./tipos";

/**
 * Landings y guías publicadas que amplían la ficha de Análisis de datos.
 * Solo rutas que ya existen en el repo (verificadas con 200 en el smoke).
 */
export const ENLACES_ANALISIS_DE_DATOS: EnlaceCurso[] = [
  { href: "/plantillas", label: "Plantillas y datasets gratis" },
  { href: "/guias/que-es-analisis-de-datos", label: "Guía: qué es análisis de datos" },
  { href: "/guias/ciencia-de-datos-vs-analisis-de-datos", label: "Guía: ciencia de datos vs. análisis de datos" },
  { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
  { href: "/profesores", label: "Equipo docente de ProgramBI" },
  { href: "/empresas/diagnostico", label: "Diagnóstico de madurez de datos para empresas" },
  { href: "/sueldos-analista-datos-chile", label: "Sueldos analista de datos Chile" },
  { href: "/cursos/sql-server", label: "Curso SQL online en vivo" },
  { href: "/cursos/power-bi", label: "Curso Power BI en vivo" },
  { href: "/cursos/python", label: "Curso Python para datos" },
];
