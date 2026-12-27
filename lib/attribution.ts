/**
 * Shared client/server attribution sanitization helpers.
 * Safe to import from both browser components and server API routes.
 */

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export const CLICK_ID_KEYS = ["fbclid", "ttclid", "gclid"] as const;

export const ATTRIBUTION_COLUMN_NAMES = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "ttclid",
  "gclid",
  "referrer",
  "landing_page",
  "first_utm_source",
  "first_utm_medium",
  "first_utm_campaign",
  "first_utm_content",
  "first_utm_term",
  "first_fbclid",
  "first_ttclid",
  "first_gclid",
  "first_referrer",
  "first_landing_page",
  "first_touch_at",
] as const;

export type AttributionColumnName = (typeof ATTRIBUTION_COLUMN_NAMES)[number];

export type AttributionDbColumns = Record<AttributionColumnName, string | null>;

const ATTRIBUTION_COLUMN_SET = new Set<string>(ATTRIBUTION_COLUMN_NAMES);
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]+/g;
const INTERNAL_REFERRER_HOSTS = new Set(["programbi.com", "www.programbi.com"]);

function cleanString(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(CONTROL_CHARS_RE, "").trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLen);
}

export function sanitizeUtmValue(raw: unknown): string | null {
  return cleanString(raw, 120);
}

export function sanitizeClickId(raw: unknown): string | null {
  return cleanString(raw, 256);
}

export function sanitizeLandingPage(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const stripped = raw.replace(CONTROL_CHARS_RE, "").trim();
  if (!stripped) return null;

  let path = stripped;
  if (/^https?:\/\//i.test(stripped)) {
    try {
      path = new URL(stripped).pathname;
    } catch {
      return null;
    }
  }

  const qIdx = path.indexOf("?");
  if (qIdx >= 0) path = path.slice(0, qIdx);
  const hIdx = path.indexOf("#");
  if (hIdx >= 0) path = path.slice(0, hIdx);

  path = path.trim();
  if (!path) return "/";
  if (!path.startsWith("/")) path = `/${path}`;
  return path.slice(0, 256);
}

export function sanitizeReferrer(raw: unknown, currentHost?: string): string | null {
  if (typeof raw !== "string") return null;
  const stripped = raw.replace(CONTROL_CHARS_RE, "").trim();
  if (!stripped) return null;

  let parsed: URL;
  try {
    parsed = new URL(stripped);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  if (!host || INTERNAL_REFERRER_HOSTS.has(host)) return null;
  if (currentHost && host === currentHost.trim().toLowerCase()) return null;

  const clean = `${parsed.origin}${parsed.pathname}`.replace(CONTROL_CHARS_RE, "").trim();
  if (!clean) return null;
  return clean.slice(0, 256);
}

export function sanitizeIsoTimestamp(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(CONTROL_CHARS_RE, "").trim();
  if (!cleaned) return null;
  const ms = Date.parse(cleaned);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString();
}

function emptyAttributionColumns(): AttributionDbColumns {
  return {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    utm_term: null,
    fbclid: null,
    ttclid: null,
    gclid: null,
    referrer: null,
    landing_page: null,
    first_utm_source: null,
    first_utm_medium: null,
    first_utm_campaign: null,
    first_utm_content: null,
    first_utm_term: null,
    first_fbclid: null,
    first_ttclid: null,
    first_gclid: null,
    first_referrer: null,
    first_landing_page: null,
    first_touch_at: null,
  };
}

/**
 * Extracts and sanitizes all 21 DB attribution columns from a request body.
 * Accepts fields at top level and/or nested under `raw.attribution`.
 * Invalid values become `null` and never throw.
 */
export function extractAttributionColumns(raw: unknown): AttributionDbColumns {
  const result = emptyAttributionColumns();
  if (!raw || typeof raw !== "object") return result;

  const root = raw as Record<string, unknown>;
  const nested =
    root.attribution && typeof root.attribution === "object"
      ? (root.attribution as Record<string, unknown>)
      : null;

  const pickRaw = (...keys: string[]): unknown => {
    if (nested) {
      for (const k of keys) {
        if (nested[k] !== undefined && nested[k] !== null && nested[k] !== "") {
          return nested[k];
        }
      }
    }
    for (const k of keys) {
      if (root[k] !== undefined && root[k] !== null && root[k] !== "") {
        return root[k];
      }
    }
    return undefined;
  };

  result.utm_source = sanitizeUtmValue(pickRaw("utm_source"));
  result.utm_medium = sanitizeUtmValue(pickRaw("utm_medium"));
  result.utm_campaign = sanitizeUtmValue(pickRaw("utm_campaign"));
  result.utm_content = sanitizeUtmValue(pickRaw("utm_content"));
  result.utm_term = sanitizeUtmValue(pickRaw("utm_term"));

  result.fbclid = sanitizeClickId(pickRaw("fbclid"));
  result.ttclid = sanitizeClickId(pickRaw("ttclid"));
  result.gclid = sanitizeClickId(pickRaw("gclid"));

  result.referrer = sanitizeReferrer(pickRaw("referrer"));
  result.landing_page = sanitizeLandingPage(pickRaw("landing_page"));

  result.first_utm_source = sanitizeUtmValue(pickRaw("first_utm_source"));
  result.first_utm_medium = sanitizeUtmValue(pickRaw("first_utm_medium"));
  result.first_utm_campaign = sanitizeUtmValue(pickRaw("first_utm_campaign"));
  result.first_utm_content = sanitizeUtmValue(pickRaw("first_utm_content"));
  result.first_utm_term = sanitizeUtmValue(pickRaw("first_utm_term"));

  result.first_fbclid = sanitizeClickId(pickRaw("first_fbclid"));
  result.first_ttclid = sanitizeClickId(pickRaw("first_ttclid"));
  result.first_gclid = sanitizeClickId(pickRaw("first_gclid"));

  result.first_referrer = sanitizeReferrer(pickRaw("first_referrer"));
  result.first_landing_page = sanitizeLandingPage(pickRaw("first_landing_page"));
  result.first_touch_at = sanitizeIsoTimestamp(pickRaw("first_touch_at"));

  return result;
}

export function hasAnyAttributionValue(cols: Partial<AttributionDbColumns>): boolean {
  for (const col of ATTRIBUTION_COLUMN_NAMES) {
    if (cols[col] != null) return true;
  }
  return false;
}

export function pickNonNullAttributionColumns(
  raw: Record<string, unknown> | null | undefined,
): Partial<AttributionDbColumns> {
  if (!raw) return {};
  const cleaned = extractAttributionColumns(raw);
  const out: Partial<AttributionDbColumns> = {};
  for (const col of ATTRIBUTION_COLUMN_NAMES) {
    if (cleaned[col] != null) {
      out[col] = cleaned[col];
    }
  }
  return out;
}

export function stripAttributionColumns<T extends Record<string, unknown>>(
  row: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (!ATTRIBUTION_COLUMN_SET.has(key)) {
      out[key] = value;
    }
  }
  return out;
}

export function isMissingAttributionColumnError(
  error: { code?: string; message?: string } | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "42703" || error.code === "PGRST204") return true;
  const msg = (error.message || "").toLowerCase();
  if (msg.includes("schema cache")) return true;
  return ATTRIBUTION_COLUMN_NAMES.some((col) => msg.includes(col));
}
