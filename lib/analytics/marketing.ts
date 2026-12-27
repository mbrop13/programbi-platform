/**
 * Marketing analytics helpers (GA4 gtag — not GTM).
 * Env (public measurement ID only, never a secret):
 *   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXX
 *   NEXT_PUBLIC_CLARITY_PROJECT_ID=xxxxxxxxxx
 * See ANALYTICS.md
 */

import {
  PRICING_VISIBILITY_EXPERIMENT_ID,
  VARIANT_COOKIE,
  isPricingVisibilityVariant,
} from "@/lib/experiments/config";
import { analyticsContext } from "@/lib/analytics/context";

export type AnalyticsEcommerceItem = {
  item_id: string;
  item_name: string;
  item_category?: string;
  price?: number;
  quantity: number;
};

export type AnalyticsParams = Record<
  string,
  string | number | boolean | AnalyticsEcommerceItem[] | null | undefined
>;

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
  "ttclid",
] as const;

const UTM_STORAGE_KEY = "pb_marketing_utm";
const PURCHASE_FIRED_KEY = "pb_purchase_tracked";
const EXP_STORAGE_KEY = "pb_exp_pricing_visibility";
const EXP_IMPRESSION_KEY = "pb_exp_pricing_impression";

/** Params that identify a handoff (OAuth) and must not split page_view / landing_page. */
const VOLATILE_PAGE_PARAMS = ["reg_ok"] as const;
const DEBUG_STORAGE_KEY = "pb_ga_debug";
const DEBUG_FLAGS = ["debug_mode", "pb_debug", "pb_ga_debug"] as const;
const INTERNAL_TRAFFIC_STORAGE_KEY = "pb_internal_traffic";
const INTERNAL_TRAFFIC_SESSION_KEY = "pb_internal_traffic_session";
const INTERNAL_TRAFFIC_PARAM = "pb_internal";
/** Same window GA4 uses to start a new session. */
const GA_SESSION_TIMEOUT_MS = 30 * 60 * 1000;

/**
 * Primera ruta de la pestaña. `generate_lead` la envía como `landing_page`
 * para no depender de la inferencia de GA4 (landing "(not set)" en 53% de
 * las sesiones).
 */
const LANDING_PATH_KEY = "pb_landing_path";

/**
 * Parámetros que gtag interpreta como fuente de campaña manual
 * (`source`/`medium`/`campaign`/`term`/`content` y sus variantes
 * `campaign_*`). Si viajan dentro de un evento **pisan** la fuente real de la
 * sesión: así aparecieron las fuentes falsas `empresas_contact` (95 sesiones),
 * `course_detail_card` (9), `course_detail_gate` (4) y
 * `course_detail_cotizar` (1), y se perdieron landings. Todo parámetro de
 * negocio con esos nombres se renombra a `lead_*` antes de `gtag("event")`;
 * el nombre del evento y el resto de los params no cambian.
 */
const RESERVED_CAMPAIGN_PARAM_ALIASES: Record<string, string> = {
  source: "lead_source",
  medium: "lead_medium",
  campaign: "lead_campaign",
  term: "lead_term",
  content: "lead_content",
  campaign_source: "lead_source",
  campaign_medium: "lead_medium",
  campaign_name: "lead_campaign",
};

/** Un clic de WhatsApp dispara el listener global y el onClick del CTA. */
const WHATSAPP_CLICK_DEDUPE_MS = 1500;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    /** gtag stub + config + first page_view already queued in dataLayer. */
    __pbGa4Init?: boolean;
    /** gtag.js finished loading, so the queued page_view has been sent. */
    __pbGtagLoaded?: boolean;
    /** Last page_view sent (path + query) to avoid SPA duplicates. */
    __pbLastPageViewKey?: string;
    /** Timestamp of the last page_view, used to detect a new GA4 session. */
    __pbLastPageViewAt?: number;
  }
}

function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * true en rutas internas donde NO se carga GA4/Clarity ni se envían eventos:
 * /admin, /admin/*, /comunidad/admin*, /referidos/admin*, /login*, /auth/* y
 * cualquier ruta que contenga "/admin/" o termine en "/admin".
 * Motivo: GA4 contaba /admin/formularios (60 vistas) y /admin/miembros (36).
 */
export function isAnalyticsDisabledPath(path?: string | null): boolean {
  const raw = path ?? (isBrowser() ? window.location.pathname : "/");
  const pathname = (raw || "/").split(/[?#]/)[0].trim().toLowerCase() || "/";
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  // Cubre /admin, /admin/*, /comunidad/admin*, /referidos/admin*.
  if (/(^|\/)admin(\/|$)/.test(normalized)) return true;
  if (normalized.startsWith("/login")) return true;
  if (normalized === "/auth" || normalized.startsWith("/auth/")) return true;
  return false;
}

function parseSearchParams(rawSearch: string): URLSearchParams {
  const clean = rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch;
  // Normalize a stray second '?' (e.g. duplicated ?ttclid=...) into '&' without altering location.
  return new URLSearchParams(clean.replace(/\?/g, "&"));
}

/** Persist first-touch UTM from the current URL (session). */
export function captureUtmFromUrl(): void {
  if (!isBrowser()) return;
  try {
    const params = parseSearchParams(window.location.search);
    const found: Record<string, string> = {};
    let hasAny = false;
    for (const key of UTM_KEYS) {
      const val = params.get(key);
      if (val) {
        found[key] = val;
        hasAny = true;
      }
    }
    if (!hasAny) return;

    const existingRaw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (existingRaw) {
      // Keep first-touch; only fill missing keys
      const existing = JSON.parse(existingRaw) as Record<string, string>;
      const merged = { ...found, ...existing };
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    } else {
      sessionStorage.setItem(
        UTM_STORAGE_KEY,
        JSON.stringify({ ...found, landing_path: window.location.pathname, captured_at: new Date().toISOString() })
      );
    }
  } catch {
    // ignore storage errors
  }
}

export function getStoredUtm(): Record<string, string> {
  if (!isBrowser()) return {};
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

export function persistExperimentVariant(variant: string): void {
  if (!isBrowser() || !isPricingVisibilityVariant(variant)) return;
  try {
    sessionStorage.setItem(
      EXP_STORAGE_KEY,
      JSON.stringify({
        experiment_id: PRICING_VISIBILITY_EXPERIMENT_ID,
        variant,
      }),
    );
  } catch {
    // ignore
  }
  try {
    if (typeof window.clarity === "function") {
      window.clarity("set", "exp_pricing", variant);
    }
  } catch {
    // ignore
  }
}

function getStoredExperiment(): { experiment_id?: string; variant?: string } {
  if (!isBrowser()) return {};
  try {
    const raw = sessionStorage.getItem(EXP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { experiment_id?: string; variant?: string };
      if (parsed?.variant) return parsed;
    }
  } catch {
    // fall through to cookie
  }
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${VARIANT_COOKIE}=([^;]*)`));
    if (!match) return {};
    const value = decodeURIComponent(match[1]);
    if (!isPricingVisibilityVariant(value)) return {};
    return { experiment_id: PRICING_VISIBILITY_EXPERIMENT_ID, variant: value };
  } catch {
    return {};
  }
}

function withUtm(params?: AnalyticsParams): AnalyticsParams {
  const utm = getStoredUtm();
  const exp = getStoredExperiment();
  return {
    ...utm,
    experiment_id: exp.experiment_id,
    variant: exp.variant,
    page_path: isBrowser() ? window.location.pathname : undefined,
    page_location: isBrowser() ? buildPageViewTarget().page_location : undefined,
    ...params,
  };
}

/** One impression per tab session, anonymous course visitors only (caller filters). */
export function trackExperimentImpression(variant: string, courseSlug?: string): void {
  if (!isBrowser() || !isPricingVisibilityVariant(variant)) return;
  try {
    if (sessionStorage.getItem(EXP_IMPRESSION_KEY)) return;
    sessionStorage.setItem(EXP_IMPRESSION_KEY, variant);
  } catch {
    // still fire
  }
  persistExperimentVariant(variant);
  trackEvent("experiment_impression", {
    experiment_id: PRICING_VISIBILITY_EXPERIMENT_ID,
    variant,
    course_slug: courseSlug,
  });
  try {
    fetch("/api/experiments/exposure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variant, course_slug: courseSlug }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

/** Lead events — exact names for GA4 DebugView / explorations. */
export const GA_LEAD_EVENTS = {
  VIEW_CURSO: "view_curso",
  VIEW_EMPRESAS: "view_empresas",
  CLICK_CTA_PRIMARY: "click_cta_primary",
  CLICK_CTA_DATOS: "click_cta_datos",
  CLICK_CTA_GUIA_CURSO: "click_cta_guia_curso",
  CLICK_COURSE_CARD: "click_course_card",
  CLICK_B2B_CTA: "click_b2b_cta",
  FORM_START: "form_start",
  CLICK_REGISTRO: "click_registro",
  SUBMIT_REGISTRO: "submit_registro",
  SIGN_UP: "sign_up",
  GENERATE_LEAD: "generate_lead",
  CLICK_WHATSAPP: "click_whatsapp",
  CLICK_COTIZAR_EMPRESAS: "click_cotizar_empresas",
  QUIZ_COMPLETE: "quiz_complete",
  WEBINAR_SIGNUP: "webinar_signup",
  /** Vista / descarga del PDF «Temario y precios». */
  VIEW_TEMARIO: "view_temario",
  DOWNLOAD_TEMARIO: "download_temario",
  /** Embudo de registro: param `step` (ver RegistroStep). */
  REGISTRO_STEP: "registro_step",
  /** Herramientas B2B. */
  DIAGNOSTICO_COMPLETE: "diagnostico_complete",
  CALCULADORA_USE: "calculadora_use",
  /** Entrada desde un asistente IA. No es un lead; vive aquí por ser la lista canónica. */
  AI_REFERRAL: "ai_referral",
  /** Flujo de regalos. */
  GIFT_START: "gift_start",
  GIFT_LEAD: "gift_lead",
  GIFT_SHARED: "gift_shared",
  GIFT_OPENED: "gift_opened",
  GIFT_ACTIVATED: "gift_activated",
  COUPON_REDEEMED: "coupon_redeemed",
} as const;

export type GenerateLeadMethod = "form" | "oauth";

const REGISTRO_LEAD_KEY = "pb_generate_lead_registro";
const REGISTRO_LEAD_WINDOW_MS = 60_000;

function isQuietLeadPath(): boolean {
  if (!isBrowser()) return false;
  const path = window.location.pathname;
  return path === "/login" || path.startsWith("/login/") || path === "/admin" || path.startsWith("/admin/");
}

function registroLeadFiredRecently(): boolean {
  if (!isBrowser()) return false;
  try {
    const at = Number(sessionStorage.getItem(REGISTRO_LEAD_KEY));
    return Number.isFinite(at) && Date.now() - at < REGISTRO_LEAD_WINDOW_MS;
  } catch {
    return false;
  }
}

function markRegistroLeadFired(): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(REGISTRO_LEAD_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

const COMMERCIAL_LEAD_WINDOW_MS = 60_000;
const commercialLeadMemory = new Map<string, number>();

function commercialLeadFiredRecently(key: string): boolean {
  const now = Date.now();
  const memAt = commercialLeadMemory.get(key);
  if (memAt !== undefined && now - memAt < COMMERCIAL_LEAD_WINDOW_MS) return true;
  if (!isBrowser()) return false;
  try {
    const at = Number(sessionStorage.getItem(key));
    return Number.isFinite(at) && now - at < COMMERCIAL_LEAD_WINDOW_MS;
  } catch {
    return false;
  }
}

function markCommercialLeadFired(key: string): void {
  const now = Date.now();
  commercialLeadMemory.set(key, now);
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(key, String(now));
  } catch {
    // ignore
  }
}

/**
 * True only for a user Supabase just created.
 * An existing confirmed email comes back as identities: [] and role "" (no error).
 * A new email signup includes the email identity. An invited user can have a role
 * and a fresh created_at with identities stripped.
 */
export function signUpCreatedUser(user: {
  id?: string;
  role?: string | null;
  created_at?: string | null;
  identities?: unknown[] | null;
} | null | undefined): boolean {
  if (!user?.id) return false;
  if (Array.isArray(user.identities) && user.identities.length > 0) return true;
  if (Array.isArray(user.identities) && user.identities.length === 0 && !user.role) return false;
  const created = user.created_at ? Date.parse(user.created_at) : NaN;
  return Number.isFinite(created) && Date.now() - created < 120_000;
}

/** Pull /cursos/[slug] or ?curso= from a path or full URL. */
export function courseSlugFromLocation(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let path = raw;
  let search = "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      path = url.pathname;
      search = url.search;
    } catch {
      return undefined;
    }
  } else {
    const q = raw.indexOf("?");
    if (q >= 0) {
      path = raw.slice(0, q);
      search = raw.slice(q);
    }
  }
  const courseMatch = path.match(/\/cursos\/([a-z0-9-]+)/i);
  if (courseMatch?.[1]) return courseMatch[1];
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return params.get("curso") || params.get("course") || undefined;
}

function inferCourseSlug(explicit?: string | null): string | undefined {
  const given = explicit?.trim();
  if (given) return given;
  if (!isBrowser()) return undefined;
  let stored: string | null = null;
  try {
    stored = sessionStorage.getItem("pb_registration_source");
  } catch {
    stored = null;
  }
  return (
    courseSlugFromLocation(window.location.pathname + window.location.search) ||
    courseSlugFromLocation(stored)
  );
}

const DEFAULT_GA_MEASUREMENT_ID = "G-CSV91QJMMJ";
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || DEFAULT_GA_MEASUREMENT_ID;

export const PRODUCTION_ANALYTICS_HOST = "www.programbi.com";

/**
 * Only `www.programbi.com` may load gtag.js, initialize GA4/Clarity, or send
 * hits/beacons to the production GA4 property. Blocks localhost, 127.0.0.1,
 * and *.vercel.app previews even when NODE_ENV === "production".
 */
export function isProductionAnalyticsHost(hostname?: string): boolean {
  const host = (hostname ?? (isBrowser() ? window.location.hostname : "")).trim().toLowerCase();
  return host === PRODUCTION_ANALYTICS_HOST;
}

function isInternalReferrerHost(host: string): boolean {
  return host === "search.google.com" || host === "vercel.com" || host.endsWith(".vercel.com");
}

/**
 * Excluye tráfico interno (equipo, GSC, panel de Vercel) para no ensuciar GA4:
 * - `?pb_internal=1` / `?pb_internal=0` alterna `localStorage.pb_internal_traffic`
 * - `localStorage.pb_internal_traffic === "1"`
 * - `document.referrer` desde `search.google.com` o `vercel.com` / `*.vercel.com`
 *   (persistido en `sessionStorage` durante la sesión de pestaña).
 */
export function isInternalTraffic(): boolean {
  if (!isBrowser()) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const toggle = params.get(INTERNAL_TRAFFIC_PARAM);
    if (toggle === "1") {
      try {
        window.localStorage.setItem(INTERNAL_TRAFFIC_STORAGE_KEY, "1");
      } catch {
        // ignore storage errors
      }
      try {
        window.sessionStorage.setItem(INTERNAL_TRAFFIC_SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      return true;
    }
    if (toggle === "0") {
      try {
        window.localStorage.removeItem(INTERNAL_TRAFFIC_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      try {
        window.sessionStorage.removeItem(INTERNAL_TRAFFIC_SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      return false;
    }
  } catch {
    // ignore URL errors
  }

  try {
    if (window.localStorage.getItem(INTERNAL_TRAFFIC_STORAGE_KEY) === "1") return true;
  } catch {
    // ignore storage errors
  }

  try {
    if (window.sessionStorage.getItem(INTERNAL_TRAFFIC_SESSION_KEY) === "1") return true;
  } catch {
    // ignore storage errors
  }

  try {
    const refHost = hostFromReferrer(document.referrer);
    if (refHost && isInternalReferrerHost(refHost)) {
      try {
        window.sessionStorage.setItem(INTERNAL_TRAFFIC_SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      return true;
    }
  } catch {
    // ignore referrer errors
  }

  return false;
}

/**
 * Debug eligibility for GA4 hits.
 * Only active on `www.programbi.com` when the visitor asks for it with
 * ?debug_mode / ?pb_debug / ?pb_ga_debug (persisted for the tab so SPA navigation keeps it).
 * Production traffic without the flag must never receive `_dbg`/`debug_mode`.
 */
export function analyticsDebugEnabled(): boolean {
  if (!isBrowser() || !isProductionAnalyticsHost()) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of DEBUG_FLAGS) {
      const flag = params.get(key);
      if (flag !== null && flag !== "0" && flag !== "false") {
        sessionStorage.setItem(DEBUG_STORAGE_KEY, "1");
        return true;
      }
    }
    return sessionStorage.getItem(DEBUG_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Stable diagnostic field: always present ("1"/"0"), safe to filter in DebugView.
 * `debug_mode` is gtag's official flag: gtag adds the protocol-level `_dbg=1` and
 * routes the hit to the debug endpoint. It is omitted in normal production
 * traffic, so a production hit without the flag is never a debug hit.
 */
function debugHitParams(): AnalyticsParams {
  const on = analyticsDebugEnabled();
  return { pb_dbg: on ? "1" : "0", ...(on ? { debug_mode: true } : {}) };
}

/** ?pb_ga_debug=1, localhost, or a Vercel preview. Never logs on www without the flag. */
export function gaDebugEnabled(): boolean {
  if (!isBrowser()) return false;
  const host = window.location.hostname;
  if (host === "localhost" || host.endsWith(".vercel.app")) return true;
  return analyticsDebugEnabled();
}

export function gaDebug(label: string, detail?: unknown): void {
  if (!gaDebugEnabled()) return;
  console.info("[pb-ga]", label, detail ?? "");
}

/** Signup fields only. No email, password, or token. */
export function debugSignUpResult(
  scope: string,
  user: {
    id?: string;
    role?: string | null;
    created_at?: string | null;
    identities?: unknown[] | null;
  } | null | undefined,
  error?: { message?: string } | null
): void {
  gaDebug(scope, {
    error: error?.message || null,
    id: Boolean(user?.id),
    role: user?.role ?? null,
    identities: Array.isArray(user?.identities) ? user.identities.length : null,
    created_at: user?.created_at ?? null,
    created: signUpCreatedUser(user),
  });
}

/** Normaliza `lead_type` para GA4 según la taxonomía canónica (sin PII). */
export function normalizeLeadType(rawLeadType?: string, formName?: string): string {
  const raw = (rawLeadType || "").trim().toLowerCase();
  if (raw === "template" || raw === "plantilla") return "template";
  if (raw === "datos_lead") return "datos_lead";
  if (raw === "b2b" || raw === "asesoria_b2b" || raw === "enterprise") return "b2b";
  if (raw === "free_class" || raw === "clase_gratis" || raw === "clase-gratis" || raw === "webinar") {
    return "free_class";
  }
  if (raw === "whatsapp") return "whatsapp";
  if (
    raw === "course_info" ||
    raw === "personal" ||
    raw === "contact" ||
    raw === "asesoria_b2c" ||
    raw === "avisame_proxima_fecha" ||
    raw === "test_nivel" ||
    raw === "bolsa_waitlist"
  ) {
    return "course_info";
  }
  const fn = (formName || "").trim().toLowerCase();
  if (fn.includes("plantilla")) return "template";
  if (fn.includes("empresa")) return "b2b";
  if (fn.includes("clase")) return "free_class";
  return raw || "course_info";
}

/**
 * Marcar generate_lead como evento clave en GA4 Admin.
 * Only call after real success (signUp OK, lead insert OK, OAuth new-user redirect).
 * Always sends via gtag (`transport_type: "beacon"`) so gtag.js attaches `_c=1`
 * key-event marking and active session parameters.
 */
export function trackGenerateLead(opts: {
  method: GenerateLeadMethod;
  /** Identificador del formulario que originó el lead (brochure_gate, empresas_contact…). */
  form_name?: string;
  course_slug?: string | null;
  page_path?: string;
  /** Tipo de lead, igual al de `lead_submit` (asesoria_b2b, temario…). */
  lead_type?: string;
  /** Antes viajaba como `source`, nombre que GA4 leía como fuente de campaña. */
  lead_source?: string;
  country?: string;
  /** Primera ruta de la pestaña (sessionStorage `pb_landing_path`). */
  landing_page?: string;
  resource?: string;
  class_id?: string;
  gate_location?: string;
}): void {
  if (!isBrowser()) return;
  if (!isProductionAnalyticsHost()) {
    gaDebug("generate_lead skipped", { reason: "non-production-host", host: window.location.hostname });
    return;
  }
  if (isInternalTraffic()) {
    gaDebug("generate_lead skipped", { reason: "internal-traffic" });
    return;
  }
  // Rutas internas (/admin, /login, /auth…): tampoco se envían leads.
  if (isAnalyticsDisabledPath(window.location.pathname)) {
    gaDebug("generate_lead skipped", { reason: "internal", path: window.location.pathname });
    return;
  }
  const course_slug = inferCourseSlug(opts.course_slug);
  const course = course_slug || undefined;
  const country = opts.country || analyticsContext().country;
  const page_path = opts.page_path || window.location.pathname;
  const landing_page = opts.landing_page || readLandingPath();
  const form_name = opts.form_name || opts.lead_source || opts.lead_type || undefined;
  const form_id = form_name || "lead_form";
  const normalizedLeadType = normalizeLeadType(opts.lead_type, form_name);
  const dedupeKey = `pb_generate_lead:${form_name || "default"}:${course_slug || "general"}`;
  if (commercialLeadFiredRecently(dedupeKey)) {
    gaDebug("generate_lead skipped", {
      reason: "dedupe-60s",
      form_name: form_name || null,
      course_slug: course_slug || null,
    });
    return;
  }
  markCommercialLeadFired(dedupeKey);
  // Never let a lead be the first hit: queue the page_view before it.
  ensurePageViewBeforeHit();
  const debug = analyticsDebugEnabled();
  const transport = GA_MEASUREMENT_ID ? "gtag" : "none";
  if (transport === "gtag") {
    trackEvent(GA_LEAD_EVENTS.GENERATE_LEAD, {
      method: opts.method,
      form_id,
      form_name,
      course,
      course_slug,
      course_interest: course_slug || undefined,
      page_path,
      lead_type: normalizedLeadType,
      lead_source: opts.lead_source,
      country,
      page_country: country,
      resource: opts.resource || undefined,
      class_id: opts.class_id || undefined,
      gate_location: opts.gate_location || undefined,
      landing_page,
      transport_type: "beacon",
      ...(debug ? { _dbg: 1 } : {}),
    });
  }
  gaDebug("generate_lead", {
    transport,
    method: opts.method,
    form_id,
    form_name: form_name || null,
    course: course || null,
    course_slug: course_slug || null,
    course_interest: course_slug || null,
    lead_type: normalizedLeadType,
    lead_source: opts.lead_source || null,
    page_country: country,
    resource: opts.resource || null,
    class_id: opts.class_id || null,
    landing_page: landing_page || null,
    pb_dbg: debug ? "1" : "0",
  });
}

type PageViewTarget = { key: string; page_path: string; page_location: string };

/** Guarda la primera ruta de la pestaña; el resto de page_view no la pisan. */
function rememberLandingPath(pagePath: string): void {
  if (!isBrowser() || !pagePath) return;
  try {
    if (sessionStorage.getItem(LANDING_PATH_KEY)) return;
    sessionStorage.setItem(LANDING_PATH_KEY, pagePath);
  } catch {
    // sessionStorage bloqueado: queda el landing_path de los UTM guardados
  }
}

/** Primera ruta de la pestaña; si no se pudo guardar, la del primer UTM visto. */
function readLandingPath(): string | undefined {
  if (!isBrowser()) return undefined;
  try {
    const stored = sessionStorage.getItem(LANDING_PATH_KEY);
    if (stored) return stored;
  } catch {
    // sigue con los UTM
  }
  const utm = getStoredUtm();
  return utm.landing_path || undefined;
}

/**
 * Build a full page_location (origin + path + query). `reg_ok` is a one-shot
 * OAuth flag and must not fragment the landing page.
 */
function buildPageViewTarget(rawPath?: string): PageViewTarget {
  const origin = window.location.origin;
  let pathname = window.location.pathname || "/";
  let search = window.location.search || "";
  if (rawPath) {
    const q = rawPath.indexOf("?");
    pathname = q >= 0 ? rawPath.slice(0, q) : rawPath;
    search = q >= 0 ? rawPath.slice(q) : "";
  }
  const hasVolatile = VOLATILE_PAGE_PARAMS.some((key) =>
    new RegExp(`(?:^|[?&])${key}=`).test(search),
  );
  if (!hasVolatile) {
    const page_path = `${pathname}${search}`;
    return { key: page_path, page_path, page_location: `${origin}${page_path}` };
  }
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  for (const key of VOLATILE_PAGE_PARAMS) params.delete(key);
  const qs = params.toString();
  const page_path = `${pathname}${qs ? `?${qs}` : ""}`;
  return { key: page_path, page_path, page_location: `${origin}${page_path}` };
}

/** One page_view via gtag event (not config: config re-runs duplicated hits). */
function sendPageViewHit(target: PageViewTarget): void {
  if (typeof window.gtag !== "function") return;
  // La primera page_view de la pestaña es la landing de la sesión: queda en
  // sessionStorage para que generate_lead la mande como `landing_page`.
  rememberLandingPath(target.page_path);
  const { country, page_type } = analyticsContext(target.page_path);
  window.gtag("event", "page_view", {
    page_location: target.page_location,
    page_path: target.page_path,
    page_title: document.title || target.page_path,
    country,
    page_type,
    ...debugHitParams(),
  });
  window.__pbLastPageViewKey = target.key;
  window.__pbLastPageViewAt = Date.now();
}

function ensureGa4(rawPath?: string): boolean {
  if (!isBrowser() || !isProductionAnalyticsHost() || isInternalTraffic() || !GA_MEASUREMENT_ID) {
    return false;
  }
  // Rutas internas: no se inicializa gtag (ni dataLayer) desde aquí.
  if (isAnalyticsDisabledPath(rawPath ?? window.location.pathname)) return false;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // Official snippet uses Arguments, not a rest-array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  if (window.__pbGa4Init) return true;
  window.__pbGa4Init = true;
  captureUtmFromUrl();
  const target = buildPageViewTarget(rawPath);
  rememberLandingPath(target.page_path);
  const debug = analyticsDebugEnabled();
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
    page_location: target.page_location,
    page_path: target.page_path,
    page_title: document.title || target.page_path,
    ...(debug ? { debug_mode: true } : {}),
  });
  sendPageViewHit(target);
  return true;
}

/**
 * Guarantee the hit that opens a session (or a new SPA route) is a page_view:
 * - after 30 min of inactivity GA4 would start a new session with the event;
 * - on client navigation the child page effects can fire before this component,
 *   so the event would otherwise be the first hit of the new route.
 */
function ensurePageViewBeforeHit(rawPath?: string): void {
  if (!ensureGa4(rawPath)) return;
  const target = buildPageViewTarget(rawPath);
  const sessionExpired = Date.now() - (window.__pbLastPageViewAt ?? 0) > GA_SESSION_TIMEOUT_MS;
  if (sessionExpired || window.__pbLastPageViewKey !== target.key) {
    sendPageViewHit(target);
  }
}

/**
 * Flush a page_view immediately when the tab returns from background after the
 * 30-min GA4 session timeout, before any scroll/user_engagement/click hit can
 * open the new session without a landing page.
 */
let visibilityListenerBound = false;
function bindSessionResumePageView(): void {
  if (!isBrowser() || visibilityListenerBound) return;
  visibilityListenerBound = true;
  const onResume = () => {
    if (document.visibilityState === "hidden") return;
    if (isInternalTraffic()) return;
    if (isAnalyticsDisabledPath(window.location.pathname)) return;
    if (!window.__pbGa4Init) return;
    const sessionExpired = Date.now() - (window.__pbLastPageViewAt ?? 0) > GA_SESSION_TIMEOUT_MS;
    if (sessionExpired) {
      sendPageViewHit(buildPageViewTarget());
    }
  };
  document.addEventListener("visibilitychange", onResume);
  window.addEventListener("focus", onResume);
  window.addEventListener("pageshow", onResume);
}

/** Safe to call on every client mount. */
export function initGa4(rawPath?: string): void {
  if (!isBrowser() || !isProductionAnalyticsHost() || isInternalTraffic()) return;
  // No se carga GA4 en rutas internas (/admin, /login, /auth…).
  if (isAnalyticsDisabledPath(rawPath ?? window.location.pathname)) return;
  bindSessionResumePageView();
  ensureGa4(rawPath);
}

/**
 * Called from next/script onLoad. gtag.js drains dataLayer in order, so after
 * this the queued js → config → page_view commands have been sent.
 */
export function markGa4Loaded(): void {
  if (!isBrowser()) return;
  window.__pbGtagLoaded = true;
}

function sanitizeEcommerceItems(items: AnalyticsEcommerceItem[]): AnalyticsEcommerceItem[] {
  return items.map((item) => {
    const clean: AnalyticsEcommerceItem = {
      item_id: item.item_id,
      item_name: item.item_name,
      quantity: item.quantity,
    };
    if (typeof item.price === "number" && Number.isFinite(item.price)) {
      clean.price = item.price;
    }
    return clean;
  });
}

/** gtag drops a recommended event such as generate_lead when a param is undefined. */
function definedParams(params: AnalyticsParams): AnalyticsParams {
  const out: AnalyticsParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      out[key] = sanitizeEcommerceItems(value);
      continue;
    }
    out[key] = value;
  }
  return out;
}

/**
 * Renombra a `lead_*` los params que GA4/gtag leen como fuente de campaña
 * manual (`source`, `medium`, `campaign`, `term`, `content`, `campaign_*`).
 * Sin esto, un evento de negocio (`lead_submit` con source "empresas_contact")
 * reescribe la fuente de la sesión: de ahí las 95 sesiones atribuidas a
 * `empresas_contact` (y 9/4/1 de `course_detail_*`) y las landings perdidas.
 * Nunca se manda `source` dentro de un evento; el dato vive en `lead_source`.
 */
function stripReservedCampaignParams(params?: AnalyticsParams): AnalyticsParams | undefined {
  if (!params) return params;
  const out: AnalyticsParams = { ...params };
  for (const [reserved, alias] of Object.entries(RESERVED_CAMPAIGN_PARAM_ALIASES)) {
    if (!(reserved in out)) continue;
    const value = out[reserved];
    delete out[reserved];
    const current = out[alias];
    if (current === undefined || current === null || current === "") out[alias] = value;
  }
  for (const [key, value] of Object.entries(out)) {
    if (Array.isArray(value)) {
      if (value.length === 0) {
        delete out[key];
      } else {
        out[key] = sanitizeEcommerceItems(value);
      }
    }
  }
  return out;
}

/** Send event to GA4 (gtag) and tag Clarity custom event when available. */
export function trackEvent(eventName: string, params?: AnalyticsParams): void {
  if (!isBrowser() || !isProductionAnalyticsHost() || isInternalTraffic()) return;
  // Rutas internas: ni un hit a GA4 ni a Clarity.
  if (isAnalyticsDisabledPath(window.location.pathname)) return;
  // Guarantees the session's first hit (and any post-30-min hit) is a page_view.
  ensurePageViewBeforeHit();
  // Country / page_type / course / guide_slug viajan en todos los eventos.
  // Lo explícito del llamador pisa el contexto (p. ej. una landing que empuja
  // a otro curso distinto del de la URL).
  const payload = definedParams({
    ...analyticsContext(),
    ...withUtm(stripReservedCampaignParams(params)),
    ...debugHitParams(),
  });

  try {
    if (GA_MEASUREMENT_ID && typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }
  } catch {
    // no-op
  }

  try {
    if (typeof window.clarity === "function") {
      window.clarity("event", eventName);
      const tagKeys = [
        "course_slug",
        "curso_slug",
        "cta_id",
        "cta_label",
        "location",
        "lead_type",
        "variant",
        "experiment_id",
        "page_path",
      ] as const;
      for (const key of tagKeys) {
        const val = payload[key];
        if (typeof val === "string" && val) {
          window.clarity("set", key, val);
        }
      }
    }
  } catch {
    // no-op
  }

  if (process.env.NODE_ENV === "development") {
    // Helpful when validating without real IDs
    console.debug("[analytics]", eventName, payload);
  }
}

/**
 * Tráfico desde asistentes IA.
 *
 * GA4 no tiene un canal estándar para ChatGPT o Perplexity: el referrer llega
 * como `chatgpt.com` y cae en Referral, y muchas apps abren el enlace sin
 * referrer y solo dejan `utm_source`. Aquí se normaliza a seis valores
 * canónicos para poder cortar por `ai_source` y por el grupo de canales
 * "Asistentes IA" (ver ANALYTICS.md).
 */
export type AiSource = "chatgpt" | "perplexity" | "gemini" | "copilot" | "claude" | "grok";

/** Host del referrer (ya sin `www.`) → fuente canónica. */
const AI_REFERRER_HOSTS: Record<string, AiSource> = {
  "chatgpt.com": "chatgpt",
  "chat.openai.com": "chatgpt",
  "perplexity.ai": "perplexity",
  "gemini.google.com": "gemini",
  "copilot.microsoft.com": "copilot",
  "claude.ai": "claude",
  "grok.com": "grok",
};

/** Valores de `utm_source` / `utm_medium` → fuente canónica (en minúsculas). */
const AI_UTM_VALUES: Record<string, AiSource> = {
  "chatgpt.com": "chatgpt",
  chatgpt: "chatgpt",
  openai: "chatgpt",
  perplexity: "perplexity",
  gemini: "gemini",
  copilot: "copilot",
  claude: "claude",
  grok: "grok",
};

const AI_REFERRAL_STORAGE_KEY = "pb_ai_referral";

/** `HTTPS://WWW.ChatGPT.com/c/123` → `chatgpt.com`; `ChatGPT` → `chatgpt`. */
function normalizeAiToken(raw?: string | null): string {
  return (raw || "")
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

function hostFromReferrer(raw?: string | null): string {
  const value = (raw || "").trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return normalizeAiToken(url.hostname);
  } catch {
    // Un referrer siempre es una URL absoluta; si llega suelto, se normaliza igual.
    return normalizeAiToken(value);
  }
}

function aiSourceFromUtm(source?: string | null, medium?: string | null): AiSource | undefined {
  for (const raw of [source, medium]) {
    const token = normalizeAiToken(raw);
    if (!token) continue;
    const match = AI_UTM_VALUES[token];
    if (match) return match;
  }
  return undefined;
}

export type AiReferral = {
  ai_source: AiSource;
  referrer_host: string;
  landing_path: string;
};

/**
 * Señal de entrada IA en la ruta actual. No envía nada: solo detecta.
 * Prioriza el referrer real y cae a `utm_source`/`utm_medium` (URL actual y,
 * como respaldo, los UTM first-touch de la sesión), para cubrir tanto enlaces
 * de ChatGPT con referrer como landings internas con UTM.
 */
export function detectAiReferral(opts?: {
  referrer?: string | null;
  path?: string | null;
}): AiReferral | undefined {
  if (!isBrowser()) return undefined;
  const referrer = opts?.referrer === undefined ? document.referrer : opts.referrer;
  const referrerHost = hostFromReferrer(referrer);
  let aiSource = referrerHost ? AI_REFERRER_HOSTS[referrerHost] : undefined;

  if (!aiSource) {
    const params = new URLSearchParams(window.location.search);
    const stored = getStoredUtm();
    aiSource =
      aiSourceFromUtm(params.get("utm_source"), params.get("utm_medium")) ??
      aiSourceFromUtm(stored.utm_source, stored.utm_medium);
  }
  if (!aiSource) return undefined;

  const rawPath = (opts?.path || window.location.pathname || "/").split(/[?#]/)[0] || "/";
  return {
    ai_source: aiSource,
    referrer_host: referrerHost || "(direct)",
    landing_path: rawPath.startsWith("/") ? rawPath : `/${rawPath}`,
  };
}

/** Flag en memoria: si sessionStorage falla, la pestaña sigue sin duplicar. */
let aiReferralSentInMemory = false;

function aiReferralAlreadySent(): boolean {
  if (aiReferralSentInMemory) return true;
  try {
    return sessionStorage.getItem(AI_REFERRAL_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markAiReferralSent(): void {
  // Antes de enviar: un remount o un cambio de ruta no puede repetirlo.
  aiReferralSentInMemory = true;
  try {
    sessionStorage.setItem(AI_REFERRAL_STORAGE_KEY, "1");
  } catch {
    // sessionStorage bloqueado: queda el flag en memoria de esta pestaña
  }
}

/**
 * Envía `ai_referral` una vez por sesión de pestaña y deja la user property
 * `ai_source`. Seguro de llamar en cada cambio de ruta: no envía pageviews
 * propios (`trackEvent` reutiliza el de la ruta) y no bloquea la hidratación.
 * Devuelve true solo cuando manda el evento.
 */
export function trackAiReferral(opts?: {
  referrer?: string | null;
  path?: string | null;
}): boolean {
  if (!isBrowser() || !isProductionAnalyticsHost() || isInternalTraffic()) return false;
  const referral = detectAiReferral(opts);
  if (!referral) return false;
  if (aiReferralAlreadySent()) return false;

  // Stub + config + page_view: el evento nunca abre la sesión ni se adelanta.
  ensureGa4();
  markAiReferralSent();

  try {
    if (typeof window.gtag === "function") {
      window.gtag("set", "user_properties", { ai_source: referral.ai_source });
    }
  } catch {
    // no-op
  }

  trackEvent(GA_LEAD_EVENTS.AI_REFERRAL, {
    ai_source: referral.ai_source,
    referrer_host: referral.referrer_host,
    landing_path: referral.landing_path,
  });

  gaDebug("ai_referral", referral);
  return true;
}

/**
 * SPA page_view. Deduped by path + query so React re-renders, Suspense
 * remounts or the mount effect never send the same route twice.
 */
export function trackPageView(path?: string): void {
  if (!isBrowser() || isInternalTraffic()) return;
  // Rutas internas (/admin, /login, /auth…): no se envía page_view.
  if (isAnalyticsDisabledPath(path ?? window.location.pathname)) return;
  bindSessionResumePageView();
  if (!ensureGa4(path)) return;
  const target = buildPageViewTarget(path);
  // Landing de la sesión = primera page_view de la pestaña.
  rememberLandingPath(target.page_path);
  const sessionExpired = Date.now() - (window.__pbLastPageViewAt ?? 0) > GA_SESSION_TIMEOUT_MS;
  if (!sessionExpired && window.__pbLastPageViewKey === target.key) return;
  sendPageViewHit(target);

  if (process.env.NODE_ENV === "development") {
    console.debug("[analytics]", "page_view", { page_path: target.page_path });
  }
}

export function trackCtaClick(ctaLabel: string, location: string, extra?: AnalyticsParams): void {
  trackEvent("cta_click", {
    cta_label: ctaLabel,
    location,
    ...extra,
  });
}

/** Descarga de la plantilla CSV de las landings de Power BI por país. */
export function trackPlantillaDownload(opts: {
  recurso: string;
  pais?: string;
  location?: string;
}): void {
  trackEvent("download_template", {
    recurso: opts.recurso,
    pais: opts.pais,
    location: opts.location ?? "curso_power_bi",
  });
}

/**
 * Vista o descarga del PDF «Temario y precios».
 * Eventos: view_temario (se abrió/visualizó) | download_temario (se descargó).
 * `location` es el punto de la UI (ficha_gate, ficha_sidebar, visor_pdf,
 * precios…) y `method` cómo se obtuvo el archivo.
 */
export function trackTemario(opts: {
  action: "view" | "download";
  course?: string | null;
  country?: string | null;
  location: string;
  method?: "pdf" | "print" | "visor";
}): void {
  const course = opts.course?.trim() || undefined;
  trackEvent(
    opts.action === "download" ? GA_LEAD_EVENTS.DOWNLOAD_TEMARIO : GA_LEAD_EVENTS.VIEW_TEMARIO,
    {
      course,
      course_slug: course,
      country: opts.country?.trim() || undefined,
      location: opts.location,
      method: opts.method,
    },
  );
}

export function trackCourseCardClick(courseSlug: string, location: string): void {
  const page_country = analyticsContext().country;
  trackEvent("course_card_click", {
    course_slug: courseSlug,
    location,
  });
  trackEvent(GA_LEAD_EVENTS.CLICK_COURSE_CARD, {
    course_slug: courseSlug,
    course_interest: courseSlug,
    card_location: location,
    page_country,
  });
  // GA4 select_item (simplified params for reports)
  trackEvent("select_item", {
    item_list_id: location,
    item_list_name: location,
    item_id: courseSlug,
    course_slug: courseSlug,
  });
}

export function trackCourseGateEvent(opts: {
  course_slug: string;
  gate_location: string;
  country?: string;
}): void {
  const page_country = opts.country || analyticsContext().country;
  trackEvent(GA_LEAD_EVENTS.CLICK_COURSE_CARD, {
    course_slug: opts.course_slug,
    course_interest: opts.course_slug,
    gate_location: opts.gate_location,
    page_country,
  });
}

export function trackFormStart(opts: {
  form_name: string;
  lead_type?: string;
  course_interest?: string | null;
  page_country?: string;
  resource?: string;
  class_id?: string;
  gate_location?: string;
}): void {
  const page_country = opts.page_country || analyticsContext().country;
  const courseInterest = opts.course_interest?.trim() || undefined;
  const dedupeKey = `form_start:${opts.form_name}:${opts.resource || courseInterest || "general"}`;
  trackEventOnce(dedupeKey, GA_LEAD_EVENTS.FORM_START, {
    form_name: opts.form_name,
    lead_type: normalizeLeadType(opts.lead_type, opts.form_name),
    course_interest: courseInterest,
    page_country,
    resource: opts.resource || undefined,
    class_id: opts.class_id || undefined,
    gate_location: opts.gate_location || undefined,
  });
}

export function trackB2bCtaClick(opts: {
  source_page: string;
  course_interest: string;
  page_country?: string;
}): void {
  const page_country = opts.page_country || analyticsContext().country;
  trackEvent(GA_LEAD_EVENTS.CLICK_B2B_CTA, {
    source_page: opts.source_page,
    course_interest: opts.course_interest,
    page_country,
  });
}

const firedOnce = new Set<string>();

export function trackEventOnce(key: string, eventName: string, params?: AnalyticsParams): void {
  if (firedOnce.has(key)) return;
  firedOnce.add(key);
  trackEvent(eventName, params);
}

function buildFallbackItems(courseSlugs?: string[]): AnalyticsEcommerceItem[] {
  if (!courseSlugs || courseSlugs.length === 0) return [];
  return courseSlugs.map((slug) => ({
    item_id: slug,
    item_name: slug,
    quantity: 1,
  }));
}

export function trackCourseView(
  courseSlug: string,
  courseTitle?: string,
  value?: number,
  pais?: string,
  currency?: string
): void {
  const country = pais || "cl";
  const resolvedCurrency = currency || "CLP";
  const itemName = courseTitle || courseSlug;
  trackEventOnce(`view_curso:${country}:${courseSlug}`, GA_LEAD_EVENTS.VIEW_CURSO, {
    curso_slug: courseSlug,
    course_title: courseTitle,
    value: value ?? undefined,
    currency: value != null ? resolvedCurrency : undefined,
    pais: country,
  });
  // GA4 recommended event, con los mismos datos para los informes de monetización.
  trackEventOnce(`view_item:${country}:${courseSlug}`, "view_item", {
    currency: resolvedCurrency,
    value: value ?? undefined,
    item_id: courseSlug,
    item_name: itemName,
    price: value ?? undefined,
    items: [
      {
        item_id: courseSlug,
        item_name: itemName,
        ...(value != null ? { price: value } : {}),
        quantity: 1,
      },
    ],
    course: courseSlug,
    course_slug: courseSlug,
  });
}

export function trackCheckoutStart(opts: {
  courseSlugs: string[];
  items?: AnalyticsEcommerceItem[];
  value?: number;
  currency?: string;
  location?: string;
  pais?: string;
}): void {
  const country = opts.pais || "cl";
  const currency = opts.currency || "CLP";
  const courseSlugsStr = opts.courseSlugs.join(",");
  const items =
    opts.items && opts.items.length > 0
      ? opts.items
      : buildFallbackItems(opts.courseSlugs);

  trackEvent("checkout_start", {
    course_slugs: courseSlugsStr,
    value: opts.value,
    currency,
    location: opts.location || "pago",
    pais: country,
    country,
    transport_type: "beacon",
  });

  const sortedSlugs = [...opts.courseSlugs].sort().join(",");
  trackEventOnce(`begin_checkout:${country}:${sortedSlugs}`, "begin_checkout", {
    currency,
    value: opts.value ?? 0,
    items,
    course_slugs: courseSlugsStr,
    pais: country,
    country,
    transport_type: "beacon",
  });
}

export function trackPurchase(opts?: {
  transactionId?: string;
  value?: number;
  currency?: string;
  courseSlugs?: string[];
  items?: AnalyticsEcommerceItem[];
  pais?: string;
  isGift?: boolean;
}): void {
  if (!isBrowser()) return;
  try {
    // Avoid double-firing on React remount / back navigation in the same session
    const key = `${PURCHASE_FIRED_KEY}:${opts?.transactionId || "default"}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // continue
  }

  const country = opts?.pais || "cl";
  const currency = opts?.currency || "CLP";
  const baseItems: AnalyticsEcommerceItem[] =
    opts?.items && opts.items.length > 0
      ? opts.items
      : opts?.courseSlugs && opts.courseSlugs.length > 0
        ? buildFallbackItems(opts.courseSlugs)
        : opts?.value != null
          ? [
              {
                item_id: "curso",
                item_name: "Curso",
                price: opts.value,
                quantity: 1,
              },
            ]
          : [];

  const items: AnalyticsEcommerceItem[] = opts?.isGift
    ? baseItems.map((it) => ({ ...it, item_category: "regalo" }))
    : baseItems;

  trackEvent("purchase", {
    transaction_id: opts?.transactionId,
    value: opts?.value,
    currency,
    items,
    ...(opts?.isGift ? { item_category: "regalo" } : {}),
    course_slugs: opts?.courseSlugs?.join(","),
    pais: country,
    country,
  });
}

export function trackGiftStart(opts: { course_slug: string; location: string }): void {
  trackEvent(GA_LEAD_EVENTS.GIFT_START, {
    course_slug: opts.course_slug,
    location: opts.location,
  });
}

export function trackGiftLead(opts: { course_slug: string }): void {
  trackEvent(GA_LEAD_EVENTS.GIFT_LEAD, {
    course_slug: opts.course_slug,
    lead_type: "regalo",
  });
}

export function trackGiftShared(opts: { method: "copy" | "whatsapp" | "pdf"; course_slug?: string }): void {
  trackEvent(GA_LEAD_EVENTS.GIFT_SHARED, {
    method: opts.method,
    ...(opts.course_slug ? { course_slug: opts.course_slug } : {}),
  });
}

export function trackGiftOpened(opts: { course_slug: string }): void {
  trackEventOnce(`gift_opened:${opts.course_slug}`, GA_LEAD_EVENTS.GIFT_OPENED, {
    course_slug: opts.course_slug,
  });
}

export function trackGiftActivated(opts: { course_slug: string }): void {
  trackEventOnce(`gift_activated:${opts.course_slug}`, GA_LEAD_EVENTS.GIFT_ACTIVATED, {
    course_slug: opts.course_slug,
  });
}

export function trackCouponRedeemed(transactionId?: string): void {
  trackEventOnce(
    `coupon_redeemed:${transactionId || "default"}`,
    GA_LEAD_EVENTS.COUPON_REDEEMED,
    {
      coupon_type: "regalo_comprador",
      ...(transactionId ? { transaction_id: transactionId } : {}),
    }
  );
}

export type WhatsAppCtaPosition =
  | "header_global"
  | "floating"
  | "footer"
  | "guia_cta"
  | "guia_top"
  | "guia_mid"
  | "guia_end"
  | "guia_sidebar"
  | "guia_sticky_mobile"
  | "curso_hero"
  | "curso_ayuda"
  | "ficha_sueldo"
  | "ficha_final"
  | "datos_portada"
  | "datos_desempleo"
  | "datos_soft"
  | "co_analista_sueldos"
  | "notify_next_date"
  | "otros";

const WHATSAPP_CTA_POSITIONS = new Set<WhatsAppCtaPosition>([
  "header_global",
  "floating",
  "footer",
  "guia_cta",
  "guia_top",
  "guia_mid",
  "guia_end",
  "guia_sidebar",
  "guia_sticky_mobile",
  "curso_hero",
  "curso_ayuda",
  "ficha_sueldo",
  "ficha_final",
  "datos_portada",
  "datos_desempleo",
  "datos_soft",
  "co_analista_sueldos",
  "notify_next_date",
  "otros",
]);

export function normalizeWhatsAppCtaPosition(raw?: string | null): WhatsAppCtaPosition {
  const val = (raw || "").trim().toLowerCase();
  if (!val) return "otros";
  if (WHATSAPP_CTA_POSITIONS.has(val as WhatsAppCtaPosition)) {
    return val as WhatsAppCtaPosition;
  }
  if (val.startsWith("guia_") || val.startsWith("guia:")) return "guia_cta";
  if (val === "ficha_hero_mobile" || val === "ficha_barra_fija") return "curso_hero";
  if (
    val.startsWith("course_detail_") ||
    val === "ficha_avisame_fecha" ||
    val === "ficha_temario_final"
  ) {
    return "curso_ayuda";
  }
  if (val === "datos_desempleo_region") return "datos_desempleo";
  return "otros";
}

/** Último click_whatsapp enviado, para descartar el doble aviso del mismo clic. */
let lastWhatsAppClick: { page: string; href: string; at: number } | null = null;

/**
 * `click_whatsapp` with the parameters requested by P6/P21:
 * course (slug), country (ISO or name) and page (current path).
 *
 * Dedupe: un mismo clic lo capturan el listener global de MarketingAnalytics y
 * el onClick del CTA. Un segundo evento dentro de 1500 ms con el mismo href
 * (o el mismo page cuando el CTA no pasa href) se ignora, así cada clic real
 * cuenta una vez. `wa_location` duplica `cta_position` para los informes nuevos.
 */
export function trackWhatsAppClick(opts?: {
  course?: string | null;
  course_slug?: string | null;
  country?: string | null;
  page?: string;
  page_path?: string;
  cta_position?: string;
  cta_location?: string;
  carrera_slug?: string;
  /** href del enlace wa.me; mejora el dedupe entre listener global y CTA. */
  href?: string | null;
}): void {
  const page =
    opts?.page ||
    opts?.page_path ||
    (isBrowser() ? window.location.pathname + window.location.search : undefined);
  const href = opts?.href?.trim() || "";
  const now = Date.now();
  if (
    lastWhatsAppClick &&
    now - lastWhatsAppClick.at < WHATSAPP_CLICK_DEDUPE_MS &&
    lastWhatsAppClick.page === (page || "") &&
    (!href || !lastWhatsAppClick.href || lastWhatsAppClick.href === href)
  ) {
    gaDebug("click_whatsapp skipped", { reason: "dedupe-1500ms", page });
    return;
  }
  lastWhatsAppClick = { page: page || "", href, at: now };
  const ctx = analyticsContext(page);
  const rawCourse = (opts?.course_slug || opts?.course || ctx.course || inferCourseSlug() || "").trim();
  const courseSlug = rawCourse && rawCourse !== "general" ? rawCourse : "general";
  const country = (opts?.country || ctx.country || "cl").trim();
  const pagePath = page || (isBrowser() ? window.location.pathname : "/");
  const pos = normalizeWhatsAppCtaPosition(opts?.cta_position || opts?.cta_location);
  trackEvent(GA_LEAD_EVENTS.CLICK_WHATSAPP, {
    course: courseSlug,
    course_slug: courseSlug,
    course_interest: courseSlug === "general" ? undefined : courseSlug,
    country,
    page_country: country,
    cta_position: pos,
    cta_location: pos,
    carrera_slug: opts?.carrera_slug || undefined,
    wa_location: pos,
    page: pagePath,
    page_type: ctx.page_type,
    // Keep legacy params for existing GA4 reports/explorations.
    page_path: pagePath,
    curso_slug: courseSlug,
    transport_type: "beacon",
  });
}

export function trackDatosCarreraClick(opts: {
  ranking: string;
  carrera_slug: string;
  posicion?: number;
  tipo?: string;
  page_path?: string;
}): void {
  trackEvent("datos_carrera_click", {
    ranking: opts.ranking,
    carrera_slug: opts.carrera_slug,
    posicion: opts.posicion,
    tipo: opts.tipo,
    page_path: opts.page_path,
  });
}

export function trackDatosCsvDownload(opts: {
  recurso: string;
  page_path?: string;
}): void {
  trackEvent("datos_download", {
    formato: "csv",
    recurso: opts.recurso,
    page_path: opts.page_path,
  });
}

export function trackDatosChartDownload(opts: {
  formato: "png" | "csv";
  chart_id: string;
  dataset: string;
  country: string;
  page_path?: string;
  recurso?: string;
}): void {
  trackEvent("datos_download", {
    formato: opts.formato,
    chart_id: opts.chart_id,
    recurso: opts.recurso ?? opts.chart_id,
    dataset: opts.dataset,
    country: opts.country,
    page_path: opts.page_path,
  });
}

export function trackDatosEmbedOpen(opts: {
  chart_id: string;
  dataset: string;
  country: string;
  page_path?: string;
}): void {
  trackEvent("datos_embed_open", {
    chart_id: opts.chart_id,
    dataset: opts.dataset,
    country: opts.country,
    page_path: opts.page_path,
  });
}

export function trackDatosEmbedCopy(opts: {
  seccion?: string;
  recurso?: string;
  chart_id?: string;
  dataset?: string;
  country?: string;
  page_path?: string;
  territorio?: string;
}): void {
  trackEvent("datos_embed_copy", {
    ...(opts.seccion !== undefined ? { seccion: opts.seccion } : {}),
    ...(opts.recurso !== undefined ? { recurso: opts.recurso } : {}),
    ...(opts.chart_id !== undefined ? { chart_id: opts.chart_id } : {}),
    ...(opts.dataset !== undefined ? { dataset: opts.dataset } : {}),
    ...(opts.country !== undefined ? { country: opts.country } : {}),
    ...(opts.page_path !== undefined ? { page_path: opts.page_path } : {}),
    ...(opts.territorio !== undefined ? { territorio: opts.territorio } : {}),
  });
}

export function trackDatosEmbedView(opts: {
  seccion?: string;
  recurso?: string;
  chart_id?: string;
  dataset?: string;
  country?: string;
  territorio?: string;
  referrer_host?: string;
}): void {
  trackEvent("datos_embed_view", {
    ...(opts.seccion !== undefined ? { seccion: opts.seccion } : {}),
    ...(opts.recurso !== undefined ? { recurso: opts.recurso } : {}),
    ...(opts.chart_id !== undefined ? { chart_id: opts.chart_id } : {}),
    ...(opts.dataset !== undefined ? { dataset: opts.dataset } : {}),
    ...(opts.country !== undefined ? { country: opts.country } : {}),
    ...(opts.territorio !== undefined ? { territorio: opts.territorio } : {}),
    ...(opts.referrer_host !== undefined ? { referrer_host: opts.referrer_host } : {}),
  });
}

export function trackClickCtaDatos(opts: {
  cta_type: "curso" | "clase_gratis" | "whatsapp_clase_gratis";
  cta_location: string;
  course_slug?: string;
  carrera_slug?: string;
  ranking?: string;
  page_path?: string;
  href?: string;
}): void {
  trackEvent(GA_LEAD_EVENTS.CLICK_CTA_DATOS, {
    cta_type: opts.cta_type,
    cta_location: opts.cta_location,
    course_slug: opts.course_slug,
    carrera_slug: opts.carrera_slug,
    ranking: opts.ranking,
    page_path: opts.page_path,
    href: opts.href,
  });
}

export function trackCtaCursoClick(opts: {
  cta_location: string;
  carrera_slug?: string;
  course_slug: string;
  page_path?: string;
  ranking?: string;
}): void {
  trackEvent("cta_curso_click", {
    cta_location: opts.cta_location,
    carrera_slug: opts.carrera_slug,
    course_slug: opts.course_slug,
    page_path: opts.page_path,
    ranking: opts.ranking,
  });
}

const CALCULATOR_RESULT_FIRED = new Set<string>();

export function trackCalculatorResult(opts: {
  calculator_id: string;
  page_country: string;
  course_interest: string;
}): void {
  if (!isBrowser()) return;
  const key = opts.calculator_id.trim();
  if (!key || CALCULATOR_RESULT_FIRED.has(key)) return;
  CALCULATOR_RESULT_FIRED.add(key);
  trackEvent("calculator_result", {
    calculator_id: key,
    page_country: opts.page_country.trim(),
    course_interest: opts.course_interest.trim(),
  });
}

export function trackCalculadoraUso(opts: {
  calculadora: string;
  pais?: string;
  page_path?: string;
}): void {
  const country = opts.pais?.trim() || undefined;
  trackEvent("calculadora_uso", {
    calculadora: opts.calculadora,
    pais: country,
    country,
    ...(opts.page_path ? { page_path: opts.page_path } : {}),
  });
}

export type GuiaCursoCtaPlacement =
  | "sidebar_desktop"
  | "sticky_mobile"
  | "post_download";

export function trackClickCtaGuiaCurso(opts: {
  course_slug: string;
  guide_slug: string;
  country: string;
  placement: GuiaCursoCtaPlacement;
}): void {
  trackEvent(GA_LEAD_EVENTS.CLICK_CTA_GUIA_CURSO, {
    course_slug: opts.course_slug,
    guide_slug: opts.guide_slug,
    country: opts.country,
    placement: opts.placement,
  });
}

export function trackGuiaCursoClick(opts: {
  guia_slug: string;
  course_slug: string;
  cta_location: string;
  pais?: string;
  page_path?: string;
}): void {
  const country = opts.pais?.trim() || undefined;
  trackEvent("cta_curso_click", {
    guia_slug: opts.guia_slug,
    guide_slug: opts.guia_slug,
    course_slug: opts.course_slug,
    course: opts.course_slug,
    cta_location: opts.cta_location,
    pais: country,
    country,
    page_path: opts.page_path,
  });
}

export function trackQuizComplete(opts: {
  tema: string;
  nivel: string;
  pais: string;
  aciertos?: number;
  total?: number;
}): void {
  trackEvent(GA_LEAD_EVENTS.QUIZ_COMPLETE, {
    tema: opts.tema,
    nivel: opts.nivel,
    pais: opts.pais,
    aciertos: opts.aciertos,
    total: opts.total,
  });
}

/** Resultado del diagnóstico de madurez de datos (herramienta B2B, 0–30). */
export function trackDiagnosticoComplete(opts: { score: number; nivel: string }): void {
  trackEvent(GA_LEAD_EVENTS.DIAGNOSTICO_COMPLETE, {
    score: opts.score,
    nivel: opts.nivel,
  });
}

/** Uso de la calculadora de ahorro por capacitación (herramienta B2B). */
export function trackCalculadoraUse(opts: { personas: number; horasAhorradasMes: number }): void {
  trackEvent(GA_LEAD_EVENTS.CALCULADORA_USE, {
    personas: opts.personas,
    horas_ahorradas_mes: opts.horasAhorradasMes,
  });
}

export function trackViewEmpresas(): void {
  trackEvent(GA_LEAD_EVENTS.VIEW_EMPRESAS);
}

/**
 * Inscripción exitosa al webinar o a la clase gratis.
 * `lead_source` separa el webinar histórico de la clase gratis del flag nuevo
 * (antes se llamaba `source`, nombre que GA4 interpretaba como campaña).
 */
export function trackWebinarSignup(opts?: {
  pais?: string | null;
  source?: string;
  course?: string | null;
  form_name?: string;
  class_id?: string;
  lead_type?: string;
}): void {
  const country = opts?.pais || analyticsContext().country;
  const leadSource = opts?.source || "webinar";
  const courseSlug = opts?.course || undefined;
  trackEvent(GA_LEAD_EVENTS.WEBINAR_SIGNUP, {
    country,
    lead_source: leadSource,
    course: courseSlug,
    course_slug: courseSlug,
  });
  trackGenerateLead({
    method: "form",
    form_name: opts?.form_name || leadSource,
    lead_type: opts?.lead_type || leadSource,
    lead_source: leadSource,
    course_slug: courseSlug,
    country,
    class_id: opts?.class_id,
  });
}

export function trackClickCtaPrimary(ctaId: string): void {
  trackEvent(GA_LEAD_EVENTS.CLICK_CTA_PRIMARY, { cta_id: ctaId });
}

export function trackClickRegistro(opts?: { cta_position?: string; course?: string | null }): void {
  trackEvent(GA_LEAD_EVENTS.CLICK_REGISTRO, {
    cta_position: opts?.cta_position || undefined,
    course: opts?.course || undefined,
  });
}

let lastSubmitRegistroAt = 0;
export function trackSubmitRegistro(opts?: {
  method?: GenerateLeadMethod;
  course_slug?: string | null;
  form_name?: string;
}): void {
  const now = Date.now();
  if (now - lastSubmitRegistroAt < 2000) {
    gaDebug("trackSubmitRegistro skipped", { reason: "2s" });
    return;
  }
  lastSubmitRegistroAt = now;
  if (isQuietLeadPath()) {
    gaDebug("trackSubmitRegistro skipped", { reason: "quiet", path: window.location.pathname });
    return;
  }
  trackEvent(GA_LEAD_EVENTS.SUBMIT_REGISTRO);
  // Formulario y confirmación OAuth del mismo alta comparten sesión <60s.
  if (registroLeadFiredRecently()) {
    gaDebug("trackSubmitRegistro skipped", { reason: "dedupe-60s" });
    return;
  }
  const method = opts?.method ?? "form";
  const formName = opts?.form_name || (method === "oauth" ? "registro_oauth" : "registro_form");
  const courseSlug = inferCourseSlug(opts?.course_slug);
  gaDebug("trackSubmitRegistro", { method, form_name: formName, course_slug: courseSlug || null });
  trackEvent(GA_LEAD_EVENTS.SIGN_UP, {
    method,
    form_name: formName,
    course_slug: courseSlug,
    transport_type: "beacon",
  });
  markRegistroLeadFired();
}

/**
 * Pasos del embudo de registro. `225 click_registro → 21 submit_registro`
 * (~90% se pierde) no se podía ubicar porque solo existían los extremos.
 */
export type RegistroStep =
  | "open"
  | "start"
  | "submit_attempt"
  | "validation_error"
  | "signup_error"
  | "confirm_pending"
  | "success"
  | "oauth_click"
  | "whatsapp_alt";

/**
 * Un paso del embudo de registro (evento `registro_step`, param `step`).
 * `reason` es un código corto y normalizado: nunca el email ni datos personales.
 */
export function trackRegistroStep(opts: {
  step: RegistroStep;
  surface: "registro_page" | "auth_modal" | "referidos";
  reason?: string;
  method?: "form" | "oauth";
  course?: string | null;
}): void {
  const course = opts.course?.trim() || undefined;
  trackEvent(GA_LEAD_EVENTS.REGISTRO_STEP, {
    step: opts.step,
    surface: opts.surface,
    reason: opts.reason,
    method: opts.method,
    course,
    course_slug: course,
  });
}

export function trackClickCotizarEmpresas(): void {
  trackEvent(GA_LEAD_EVENTS.CLICK_COTIZAR_EMPRESAS);
}

/** Home primary CTA that also starts registration. */
export function trackHomePrimaryRegistro(ctaId: string): void {
  trackClickCtaPrimary(ctaId);
  trackClickRegistro();
}

export function trackNavRegistro(pathname?: string): void {
  trackClickRegistro();
  if (pathname === "/") {
    trackClickCtaPrimary("home_nav_registrarse");
  }
}

export function trackLeadSubmit(
  leadType: string,
  source?: string,
  courseSlug?: string,
  opts?: {
    form_name?: string;
    country?: string;
    resource?: string;
    class_id?: string;
    gate_location?: string;
  },
): void {
  const country = opts?.country || analyticsContext().country;
  const formName = opts?.form_name || source || leadType;
  const normalizedLeadType = normalizeLeadType(leadType, formName);
  // `lead_source`, no `source`: GA4 lee `source` como fuente de campaña manual
  // y la sesión quedaba atribuida a "empresas_contact" (95 sesiones).
  trackEvent("lead_submit", {
    lead_type: normalizedLeadType,
    lead_source: source,
    form_name: formName,
    course_slug: courseSlug,
    country,
    transport_type: "beacon",
  });
  // Marcar generate_lead como evento clave en GA4 Admin
  trackGenerateLead({
    method: "form",
    form_name: formName,
    course_slug: courseSlug,
    lead_type: normalizedLeadType,
    lead_source: source,
    country,
    resource: opts?.resource,
    class_id: opts?.class_id,
    gate_location: opts?.gate_location,
  });
}
