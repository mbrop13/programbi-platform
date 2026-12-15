import { logos } from "@/lib/data/site";

/**
 * Fuente única de prueba social real del sitio (confirmada por Manu el 15 dic 2026).
 * Sin cifras inventadas ni agregados nuevos.
 */
export const PRUEBA_SOCIAL = {
  alumnosFormados: "+5.000",
  calificacion: "4,9",
  calificacionEscala: "4.9 / 5",
  fuenteCalificacion: null as string | null,
  leyendaCorta: "+5.000 alumnos · 4,9 de calificación",
  empresas: logos,
} as const;
