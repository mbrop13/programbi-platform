/**
 * Configuración central de la campaña de Regalos (Navidad 2026 y temporadas futuras).
 *
 * Todas las fechas se interpretan en `America/Santiago` (hora de Chile continental)
 * usando `Intl.DateTimeFormat` para manejar automáticamente cambios de horario.
 */

export type TemporadaRegalos =
  | "navidad"
  | "dia_padre"
  | "dia_madre"
  | "cumpleanos"
  | "egreso";

export const CAMPANA_REGALOS_CONFIG = {
  activa: true,
  codigo: "regalo_navidad_2026",
  temporada: "navidad" as TemporadaRegalos,
  zona: "America/Santiago",
  inicioLocal: "2026-12-16T00:00:00",
  finLocal: "2026-12-31T23:59:59",
  finTexto: "el 31 de diciembre de 2026",
  finTextoCorto: "hasta el 31 de diciembre",
  descuentoRegaloPct: 10,
  cuponCompradorPct: 10,
  cuponCompradorVigenciaDias: 60,
  vigenciaRegaloMeses: 12,
  /** Por defecto NO acumula: se aplica el mayor descuento entre la promo vigente y el 10 % de regalo. */
  permitirAcumular: false,
  /** Por defecto NO acumula con otras promociones vigentes. */
  cuponCompradorPermiteAcumular: false,
  ultimoMinutoInicioLocal: "2026-12-22T00:00:00",
  ultimoMinutoFinLocal: "2026-12-24T23:59:59",
} as const;

export interface TextosTemporada {
  titulo: string;
  subtitulo: string;
  etiqueta: string;
  ctaPrincipal: string;
}

export const TEXTOS_TEMPORADA: Record<TemporadaRegalos, TextosTemporada> = {
  navidad: {
    titulo: "Navidad 2026 en ProgramBI",
    subtitulo: "Regala formación en vivo en datos e inteligencia artificial con certificado listo para imprimir.",
    etiqueta: "Especial Navidad",
    ctaPrincipal: "Regalar un curso",
  },
  dia_padre: {
    titulo: "Día del Padre en ProgramBI",
    subtitulo: "Regala un curso en vivo para potenciar su carrera en datos y análisis.",
    etiqueta: "Día del Padre",
    ctaPrincipal: "Regalar un curso",
  },
  dia_madre: {
    titulo: "Día de la Madre en ProgramBI",
    subtitulo: "Regala formación práctica en vivo con acompañamiento docente.",
    etiqueta: "Día de la Madre",
    ctaPrincipal: "Regalar un curso",
  },
  cumpleanos: {
    titulo: "Regala aprendizaje en su cumpleaños",
    subtitulo: "Un curso en vivo con entrega programada y 12 meses para activarlo.",
    etiqueta: "Cumpleaños",
    ctaPrincipal: "Regalar un curso",
  },
  egreso: {
    titulo: "Regalo de egreso profesional",
    subtitulo: "Impulsa su próximo paso laboral con clases en vivo y proyectos reales.",
    etiqueta: "Egreso y titulación",
    ctaPrincipal: "Regalar un curso",
  },
};

/**
 * Marcadores legales que Manu completará por separado en las bases (`/regalo/bases`).
 * No inventar razón social, RUT ni domicilio.
 */
export const DATOS_LEGALES_REGALOS = {
  razonSocial: "[RAZÓN SOCIAL]",
  rut: "[RUT]",
  domicilio: "[DOMICILIO]",
  correoContacto: "[CORREO DE CONTACTO]",
  confirmarPaises: "[CONFIRMAR PAÍSES PARTICIPANTES]",
  confirmarMayoriaEdad: "[CONFIRMAR]",
  confirmarReembolso: "[CONFIRMAR POLÍTICA DE REEMBOLSO APLICABLE A REGALOS]",
  detalleAcumulacionCupon: "[INDICAR SI SE ACUMULA O NO CON OTRAS PROMOCIONES]",
} as const;

function getSantiagoParts(utcMs: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPANA_REGALOS_CONFIG.zona,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(utcMs));

  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = Number(p.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
  };
}

/**
 * Convierte una fecha/hora local en America/Santiago (`YYYY-MM-DDTHH:mm:ss` o `YYYY-MM-DDTHH:mm`)
 * a instante UTC en milisegundos, resolviendo iterativamente el desfase (DST incluido).
 */
export function localSantiagoToUtcMs(localIso: string): number {
  const m = localIso
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) {
    throw new Error(`Formato de fecha local inválido: ${localIso}`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6] ?? "0");

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = targetAsUtc + 3 * 3600 * 1000;

  for (let i = 0; i < 3; i++) {
    const p = getSantiagoParts(guess);
    const actualAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const diff = targetAsUtc - actualAsUtc;
    if (diff === 0) break;
    guess += diff;
  }

  return guess;
}

export function localSantiagoToUtcIso(localIso: string): string {
  return new Date(localSantiagoToUtcMs(localIso)).toISOString();
}

export function ventanaCampanaRegalos(): { inicioMs: number; finMs: number } {
  return {
    inicioMs: localSantiagoToUtcMs(CAMPANA_REGALOS_CONFIG.inicioLocal),
    finMs: localSantiagoToUtcMs(CAMPANA_REGALOS_CONFIG.finLocal),
  };
}

export function campanaRegalosActiva(nowMs: number = Date.now()): boolean {
  if (!CAMPANA_REGALOS_CONFIG.activa) return false;
  const { inicioMs, finMs } = ventanaCampanaRegalos();
  return nowMs >= inicioMs && nowMs <= finMs;
}

export function mensajeUltimoMinutoActivo(nowMs: number = Date.now()): boolean {
  if (!CAMPANA_REGALOS_CONFIG.activa) return false;
  const inicioMs = localSantiagoToUtcMs(CAMPANA_REGALOS_CONFIG.ultimoMinutoInicioLocal);
  const finMs = localSantiagoToUtcMs(CAMPANA_REGALOS_CONFIG.ultimoMinutoFinLocal);
  return nowMs >= inicioMs && nowMs <= finMs;
}

export function textoTemporadaActiva(): TextosTemporada {
  return TEXTOS_TEMPORADA[CAMPANA_REGALOS_CONFIG.temporada];
}

export function formatFechaChile(utcIsoOrDate: string | Date): string {
  const date = typeof utcIsoOrDate === "string" ? new Date(utcIsoOrDate) : utcIsoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  const formatted = new Intl.DateTimeFormat("es-CL", {
    timeZone: CAMPANA_REGALOS_CONFIG.zona,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted} (hora de Chile)`;
}

export function formatFechaCortaChile(utcIsoOrDate: string | Date): string {
  const date = typeof utcIsoOrDate === "string" ? new Date(utcIsoOrDate) : utcIsoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: CAMPANA_REGALOS_CONFIG.zona,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
