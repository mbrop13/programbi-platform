import { z } from "zod";
import {
  CAMPANA_REGALOS_CONFIG,
  campanaRegalosActiva,
  localSantiagoToUtcMs,
} from "@/lib/campanas/regalos-navidad";

export const GIFT_DELIVERY_MODES = [
  "now",
  "christmas_eve",
  "christmas_morning",
  "custom",
] as const;

export type GiftDeliveryMode = (typeof GIFT_DELIVERY_MODES)[number];

export interface DeliveryOption {
  mode: GiftDeliveryMode;
  label: string;
  description: string;
  scheduledUtcIso?: string;
}

const CHRISTMAS_EVE_LOCAL = "2026-12-24T20:00:00";
const CHRISTMAS_MORNING_LOCAL = "2026-12-25T09:00:00";

/** Normaliza correo para comparación y almacenamiento: solo `trim()` + minúsculas. NO elimina `+alias` ni puntos. */
export function normalizeGiftEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Verificación estricta de correo: `trim().toLowerCase()` sin aceptar `+alias` ni normalización de puntos. */
export function emailsMatchStrict(input: string, expected: string): boolean {
  if (!input || !expected) return false;
  return normalizeGiftEmail(input) === normalizeGiftEmail(expected);
}

/** Sanitiza mensaje personal: remueve etiquetas HTML, caracteres de control y recorta a 300 caracteres. */
export function sanitizeGiftMessage(raw: string | null | undefined): string {
  if (!raw) return "";
  const withoutTags = raw.replace(/<[^>]*>/g, "");
  const withoutControls = withoutTags.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  const collapsed = withoutControls.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return collapsed.slice(0, 300);
}

/** Enmascara un correo para logs de auditoría sin guardar el correo completo. */
export function maskEmailForLog(raw: string): string {
  const norm = normalizeGiftEmail(raw);
  const at = norm.indexOf("@");
  if (at <= 0) return "***";
  const local = norm.slice(0, at);
  const domain = norm.slice(at + 1);
  const visibleLocal = local.length <= 2 ? `${local[0] ?? "*"}*` : `${local.slice(0, 2)}***`;
  const dot = domain.indexOf(".");
  const visibleDomain = dot > 1 ? `${domain.slice(0, 2)}***${domain.slice(dot)}` : "***";
  return `${visibleLocal}@${visibleDomain}`;
}

/**
 * Opciones disponibles de entrega programada en zona `America/Santiago`.
 * Las opciones del 24 y 25 de diciembre solo aparecen si todavía no pasaron.
 */
export function availableDeliveryOptions(nowMs: number = Date.now()): DeliveryOption[] {
  const options: DeliveryOption[] = [
    {
      mode: "now",
      label: "Ahora mismo",
      description: "Se envía apenas se confirme el pago.",
    },
  ];

  const eveMs = localSantiagoToUtcMs(CHRISTMAS_EVE_LOCAL);
  if (eveMs > nowMs + 60_000) {
    options.push({
      mode: "christmas_eve",
      label: "24 de diciembre, 20:00 (hora de Chile)",
      description: "Ideal para abrir en Nochebuena.",
      scheduledUtcIso: new Date(eveMs).toISOString(),
    });
  }

  const morningMs = localSantiagoToUtcMs(CHRISTMAS_MORNING_LOCAL);
  if (morningMs > nowMs + 60_000) {
    options.push({
      mode: "christmas_morning",
      label: "25 de diciembre, 09:00 (hora de Chile)",
      description: "Llega en la mañana de Navidad.",
      scheduledUtcIso: new Date(morningMs).toISOString(),
    });
  }

  options.push({
    mode: "custom",
    label: "Elegir fecha y hora",
    description: "Horario de Chile continental (America/Santiago).",
  });

  return options;
}

/**
 * Resuelve la fecha/hora de entrega a UTC.
 * Rechaza fechas pasadas (salvo que sea un modo fijo que justo pasó entre abrir el form y pagar: en ese caso se entrega de inmediato)
 * y rechaza fechas posteriores a la vigencia del regalo (12 meses).
 */
export function resolveScheduledDeliveryUtc(
  mode: GiftDeliveryMode,
  customLocalIso?: string | null,
  nowMs: number = Date.now()
): { ok: true; utcIso: string; immediate: boolean } | { ok: false; error: string } {
  const maxDate = new Date(nowMs);
  maxDate.setMonth(maxDate.getMonth() + CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses);
  const maxMs = maxDate.getTime();

  if (mode === "now") {
    return { ok: true, utcIso: new Date(nowMs).toISOString(), immediate: true };
  }

  if (mode === "christmas_eve") {
    const ms = localSantiagoToUtcMs(CHRISTMAS_EVE_LOCAL);
    if (ms <= nowMs) {
      return { ok: true, utcIso: new Date(nowMs).toISOString(), immediate: true };
    }
    return { ok: true, utcIso: new Date(ms).toISOString(), immediate: false };
  }

  if (mode === "christmas_morning") {
    const ms = localSantiagoToUtcMs(CHRISTMAS_MORNING_LOCAL);
    if (ms <= nowMs) {
      return { ok: true, utcIso: new Date(nowMs).toISOString(), immediate: true };
    }
    return { ok: true, utcIso: new Date(ms).toISOString(), immediate: false };
  }

  if (!customLocalIso || typeof customLocalIso !== "string") {
    return { ok: false, error: "Selecciona una fecha y hora de entrega." };
  }

  const normalized = customLocalIso.trim().length === 16
    ? `${customLocalIso.trim()}:00`
    : customLocalIso.trim();

  let ms: number;
  try {
    ms = localSantiagoToUtcMs(normalized);
  } catch {
    return { ok: false, error: "La fecha y hora de entrega no tiene un formato válido." };
  }

  if (ms < nowMs - 60_000) {
    return { ok: false, error: "La fecha de entrega no puede estar en el pasado." };
  }
  if (ms > maxMs) {
    return {
      ok: false,
      error: `La entrega debe programarse dentro de los próximos ${CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses} meses.`,
    };
  }

  return { ok: true, utcIso: new Date(ms).toISOString(), immediate: ms <= nowMs };
}

export type GiftShareMedium = "whatsapp" | "email" | "qr" | "copy";

export function buildGiftShareUrl(token: string, medium?: GiftShareMedium): string {
  const base = `https://www.programbi.com/regalo/${encodeURIComponent(token)}`;
  if (!medium) return base;
  const params = new URLSearchParams({
    utm_source: "regalo",
    utm_medium: medium,
    utm_campaign: campanaRegalosActiva() ? CAMPANA_REGALOS_CONFIG.codigo : "regalo",
  });
  return `${base}?${params.toString()}`;
}

export const createGiftSchema = z
  .object({
    courseSlug: z.string().min(2).max(100),
    levelName: z.string().min(1).max(80).optional().nullable(),
    pais: z.string().max(8).optional().nullable(),
    buyerName: z.string().trim().min(2, "Ingresa tu nombre").max(120),
    buyerEmail: z.string().trim().email("Ingresa un correo válido").max(254),
    buyerWhatsapp: z.string().trim().max(30).optional().nullable(),
    recipientName: z.string().trim().min(2, "Ingresa el nombre de quien recibe").max(120),
    recipientEmail: z.string().trim().email("Ingresa el correo de quien recibe").max(254),
    recipientEmailConfirm: z.string().trim().email("Confirma el correo de quien recibe").max(254),
    personalMessage: z.string().max(500).optional().nullable(),
    deliveryMode: z.enum(GIFT_DELIVERY_MODES).default("now"),
    customDeliveryLocal: z.string().max(32).optional().nullable(),
    _website: z.string().optional().nullable(),
    _t: z.any().optional(),
  })
  .refine(
    (data) =>
      normalizeGiftEmail(data.recipientEmail) ===
      normalizeGiftEmail(data.recipientEmailConfirm),
    {
      message: "Los correos del destinatario no coinciden.",
      path: ["recipientEmailConfirm"],
    }
  );

export const verifyGiftSchema = z.object({
  token: z.string().trim().min(16).max(128),
  email: z.string().trim().email("Ingresa un correo válido").max(254),
});

export const activateGiftSchema = z.object({
  token: z.string().trim().min(16).max(128),
  selectedStartDate: z.string().trim().max(32).optional().nullable(),
});

export const correctRecipientEmailSchema = z
  .object({
    giftId: z.string().uuid(),
    sig: z.string().min(8).max(200),
    recipientEmail: z.string().trim().email("Ingresa un correo válido").max(254),
    recipientEmailConfirm: z.string().trim().email("Confirma el correo").max(254),
  })
  .refine(
    (data) =>
      normalizeGiftEmail(data.recipientEmail) ===
      normalizeGiftEmail(data.recipientEmailConfirm),
    {
      message: "Los correos no coinciden.",
      path: ["recipientEmailConfirm"],
    }
  );
