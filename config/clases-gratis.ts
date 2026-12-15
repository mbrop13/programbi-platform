/**
 * Configuración centralizada de próximas clases gratis con fecha fija.
 *
 * REGLA IMPORTANTE:
 * - Mantener `CLASES_GRATIS` VACÍA (`[]`) mientras no haya fechas reales confirmadas.
 * - El curso de Claude inicia el 11 de enero de 2027; la fecha de su clase gratis la define Manu.
 * - `inicio` debe ir en formato ISO con zona horaria de Chile (`America/Santiago`), p. ej. `-03:00` en verano o `-04:00` en invierno.
 *
 * NO PUBLICAR ESTE EJEMPLO (solo referencia de formato para Manu):
 * {
 *   id: "claude-ene-2027",
 *   curso: "claude",
 *   inicio: "2027-01-06T19:30:00-03:00",
 *   duracionMin: 60,
 *   // paises: ["cl", "mx", "co"], // opcional; si se omite aplica a todos los países
 * }
 */

export interface ClaseGratisConfig {
  id: string;
  curso: string;
  inicio: string;
  duracionMin: number;
  paises?: string[];
}

export const CLASES_GRATIS: readonly ClaseGratisConfig[] = [];

const ZONA_POR_PAIS: Record<string, string> = {
  cl: "America/Santiago",
  mx: "America/Mexico_City",
  co: "America/Bogota",
  pe: "America/Lima",
  ar: "America/Argentina/Buenos_Aires",
  uy: "America/Montevideo",
  py: "America/Asuncion",
  cr: "America/Costa_Rica",
  sv: "America/El_Salvador",
  es: "Europe/Madrid",
};

const NOMBRE_PAIS_HORA: Record<string, string> = {
  cl: "Chile",
  mx: "México",
  co: "Colombia",
  pe: "Perú",
  ar: "Argentina",
  uy: "Uruguay",
  py: "Paraguay",
  cr: "Costa Rica",
  sv: "El Salvador",
  es: "España",
};

export function zonaHorariaPais(pais?: string): string {
  const iso = (pais || "cl").trim().toLowerCase();
  return ZONA_POR_PAIS[iso] || "America/Santiago";
}

export function nombrePaisHora(pais?: string): string {
  const iso = (pais || "cl").trim().toLowerCase();
  return NOMBRE_PAIS_HORA[iso] || "Chile";
}

/**
 * Devuelve la próxima clase gratis futura para el curso y país dados.
 * Si no hay una específica para ese curso, cae a la próxima de cualquier curso.
 */
export function proximaClaseGratis(opts: {
  curso?: string;
  pais?: string;
  ahora?: Date;
}): ClaseGratisConfig | null {
  if (CLASES_GRATIS.length === 0) return null;
  const ahoraMs = (opts.ahora ?? new Date()).getTime();
  const iso = (opts.pais || "cl").trim().toLowerCase();

  const vigentes = CLASES_GRATIS.filter((item) => {
    const ms = Date.parse(item.inicio);
    if (!Number.isFinite(ms) || ms <= ahoraMs) return false;
    if (item.paises && item.paises.length > 0) {
      return item.paises.map((p) => p.toLowerCase()).includes(iso);
    }
    return true;
  }).sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio));

  if (vigentes.length === 0) return null;
  if (opts.curso) {
    const exacta = vigentes.find((item) => item.curso === opts.curso);
    if (exacta) return exacta;
  }
  return vigentes[0] ?? null;
}

/**
 * Formatea:
 * «Próxima clase gratis: {curso}, {día de la semana} {fecha}, {hora} (hora de {país})»
 */
export function formatearProximaClaseGratis(
  clase: ClaseGratisConfig,
  pais: string,
  nombreCurso: string,
): string {
  const fecha = new Date(clase.inicio);
  const timeZone = zonaHorariaPais(pais);
  const paisNombre = nombrePaisHora(pais);

  const diaSemana = new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    timeZone,
  }).format(fecha);

  const fechaTexto = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    timeZone,
  }).format(fecha);

  const horaTexto = new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(fecha);

  return `Próxima clase gratis: ${nombreCurso}, ${diaSemana} ${fechaTexto}, ${horaTexto} (hora de ${paisNombre})`;
}

/**
 * JSON-LD `Event` para una clase gratis confirmada (online por Zoom, gratuita).
 */
export function jsonLdEventoClaseGratis(
  clase: ClaseGratisConfig,
  nombreCurso: string,
  courseUrl: string,
) {
  const startDate = new Date(clase.inicio);
  if (Number.isNaN(startDate.getTime())) return null;
  const endDate = new Date(startDate.getTime() + clase.duracionMin * 60_000);

  return {
    "@type": "Event",
    name: `Clase gratis en vivo: ${nombreCurso}`,
    startDate: clase.inicio,
    endDate: endDate.toISOString(),
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    location: {
      "@type": "VirtualLocation",
      url: courseUrl,
    },
    organizer: {
      "@type": "Organization",
      name: "ProgramBI",
      url: "https://www.programbi.com",
    },
  };
}
