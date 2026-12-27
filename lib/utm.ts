import {
  CLICK_ID_KEYS,
  UTM_KEYS,
  sanitizeClickId,
  sanitizeIsoTimestamp,
  sanitizeLandingPage,
  sanitizeReferrer,
  sanitizeUtmValue,
} from "@/lib/attribution";

const LEGACY_SESSION_KEY = "pb_first_touch_utm";
const FIRST_TOUCH_STORAGE_KEY = "pb_attr_first_v1";
const LAST_TOUCH_STORAGE_KEY = "pb_attr_last_v1";
const ATTRIBUTION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const ATTRIBUTION_KEYS = [...UTM_KEYS, ...CLICK_ID_KEYS] as const;

type TouchSnapshot = {
  landing_page: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  ttclid?: string;
  gclid?: string;
  first_touch_at?: string;
};

type StoredTouch = {
  data: TouchSnapshot;
  expiresAt: number;
};

export type PageAttribution = {
  landing_path: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  ttclid?: string;
  referrer?: string;
  landing_page?: string;
  first_utm_source?: string;
  first_utm_medium?: string;
  first_utm_campaign?: string;
  first_utm_content?: string;
  first_utm_term?: string;
  first_fbclid?: string;
  first_ttclid?: string;
  first_gclid?: string;
  first_referrer?: string;
  first_landing_page?: string;
  first_touch_at?: string;
  referral_code?: string;
};

let memoryFirst: StoredTouch | null = null;
let memoryLast: StoredTouch | null = null;

/** Resets in-memory attribution fallback (for isolated unit tests). */
export function resetAttributionMemoryForTests(): void {
  memoryFirst = null;
  memoryLast = null;
}

function sanitizeSnapshot(raw: unknown): TouchSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const snap: TouchSnapshot = {
    landing_page: sanitizeLandingPage(obj.landing_page ?? obj.landing_path) || "/",
  };
  const utmSource = sanitizeUtmValue(obj.utm_source);
  const utmMedium = sanitizeUtmValue(obj.utm_medium);
  const utmCampaign = sanitizeUtmValue(obj.utm_campaign);
  const utmContent = sanitizeUtmValue(obj.utm_content);
  const utmTerm = sanitizeUtmValue(obj.utm_term);
  const fbclid = sanitizeClickId(obj.fbclid);
  const ttclid = sanitizeClickId(obj.ttclid);
  const gclid = sanitizeClickId(obj.gclid);
  const referrer = sanitizeReferrer(obj.referrer);
  const firstTouchAt = sanitizeIsoTimestamp(obj.first_touch_at);

  if (utmSource) snap.utm_source = utmSource;
  if (utmMedium) snap.utm_medium = utmMedium;
  if (utmCampaign) snap.utm_campaign = utmCampaign;
  if (utmContent) snap.utm_content = utmContent;
  if (utmTerm) snap.utm_term = utmTerm;
  if (fbclid) snap.fbclid = fbclid;
  if (ttclid) snap.ttclid = ttclid;
  if (gclid) snap.gclid = gclid;
  if (referrer) snap.referrer = referrer;
  if (firstTouchAt) snap.first_touch_at = firstTouchAt;
  return snap;
}

function readStoredTouch(key: string, nowMs: number, isFirst: boolean): StoredTouch | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as { data?: unknown; expiresAt?: unknown };
      if (typeof parsed.expiresAt === "number" && parsed.expiresAt > nowMs) {
        const snap = sanitizeSnapshot(parsed.data);
        if (snap) return { data: snap, expiresAt: parsed.expiresAt };
      } else {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // localStorage may throw in private mode or sandboxed iframes
  }

  const mem = isFirst ? memoryFirst : memoryLast;
  if (mem && mem.expiresAt > nowMs) return mem;
  if (mem && mem.expiresAt <= nowMs) {
    if (isFirst) memoryFirst = null;
    else memoryLast = null;
  }
  return null;
}

function writeStoredTouch(key: string, snap: TouchSnapshot, nowMs: number, isFirst: boolean): StoredTouch {
  const entry: StoredTouch = {
    data: snap,
    expiresAt: nowMs + ATTRIBUTION_TTL_MS,
  };
  if (isFirst) memoryFirst = entry;
  else memoryLast = entry;
  try {
    window.localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // ignore storage errors; memory fallback already updated
  }
  return entry;
}

function readLegacySessionTouch(): TouchSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(LEGACY_SESSION_KEY);
    if (!raw) return null;
    return sanitizeSnapshot(JSON.parse(raw));
  } catch {
    return null;
  }
}

function fromCurrentPage(): TouchSnapshot {
  const rawSearch = window.location.search.startsWith("?")
    ? window.location.search.slice(1)
    : window.location.search;
  const params = new URLSearchParams(rawSearch.replace(/\?/g, "&"));

  const snap: TouchSnapshot = {
    landing_page: sanitizeLandingPage(window.location.pathname) || "/",
  };

  const utmSource = sanitizeUtmValue(params.get("utm_source"));
  const utmMedium = sanitizeUtmValue(params.get("utm_medium"));
  const utmCampaign = sanitizeUtmValue(params.get("utm_campaign"));
  const utmContent = sanitizeUtmValue(params.get("utm_content"));
  const utmTerm = sanitizeUtmValue(params.get("utm_term"));
  const fbclid = sanitizeClickId(params.get("fbclid"));
  const ttclid = sanitizeClickId(params.get("ttclid"));
  const gclid = sanitizeClickId(params.get("gclid"));
  const referrer = sanitizeReferrer(document.referrer, window.location.hostname);

  if (utmSource) snap.utm_source = utmSource;
  if (utmMedium) snap.utm_medium = utmMedium;
  if (utmCampaign) snap.utm_campaign = utmCampaign;
  if (utmContent) snap.utm_content = utmContent;
  if (utmTerm) snap.utm_term = utmTerm;
  if (fbclid) snap.fbclid = fbclid;
  if (ttclid) snap.ttclid = ttclid;
  if (gclid) snap.gclid = gclid;
  if (referrer) snap.referrer = referrer;
  return snap;
}

function hasCampaignSignal(snap: TouchSnapshot): boolean {
  return Boolean(
    snap.utm_source ||
      snap.utm_medium ||
      snap.utm_campaign ||
      snap.utm_content ||
      snap.utm_term ||
      snap.fbclid ||
      snap.ttclid ||
      snap.gclid,
  );
}

function readReferralCode(): string | undefined {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
    if (fromUrl && /^[A-Z0-9_-]{4,16}$/.test(fromUrl)) {
      return fromUrl;
    }
    const match = document.cookie.match(/(?:^|; )pb_ref=([^;]*)/);
    if (match) {
      const fromCookie = decodeURIComponent(match[1]).trim().toUpperCase();
      if (/^[A-Z0-9_-]{4,16}$/.test(fromCookie)) {
        return fromCookie;
      }
    }
    const rawRef = window.localStorage.getItem("pb_ref_v1");
    if (rawRef) {
      const parsed = JSON.parse(rawRef) as { code?: unknown; expiresAt?: unknown };
      if (
        typeof parsed.code === "string" &&
        typeof parsed.expiresAt === "number" &&
        Date.now() <= parsed.expiresAt &&
        /^[A-Z0-9_-]{4,16}$/.test(parsed.code)
      ) {
        return parsed.code;
      }
    }
  } catch {
    // ignore storage/cookie errors
  }
  return undefined;
}

/**
 * Captures and reads first-touch and last-touch attribution (30-day TTL in localStorage).
 * - First touch is written once until it expires after 30 days.
 * - Last touch updates only on new campaign/click-id signals or a different external referrer.
 * - Internal navigation never clears or overwrites stored attribution.
 */
export function captureAndReadAttribution(nowMs: number = Date.now()): PageAttribution {
  if (typeof window === "undefined") return { landing_path: "/" };

  const current = fromCurrentPage();
  const currentHasCampaign = hasCampaignSignal(current);
  const currentHasExternalReferrer = Boolean(current.referrer);

  let firstEntry = readStoredTouch(FIRST_TOUCH_STORAGE_KEY, nowMs, true);
  if (!firstEntry) {
    const legacy = !currentHasCampaign && !currentHasExternalReferrer ? readLegacySessionTouch() : null;
    const initialSnap: TouchSnapshot = legacy
      ? { ...legacy, first_touch_at: legacy.first_touch_at || new Date(nowMs).toISOString() }
      : { ...current, first_touch_at: new Date(nowMs).toISOString() };
    firstEntry = writeStoredTouch(FIRST_TOUCH_STORAGE_KEY, initialSnap, nowMs, true);
  }

  let lastEntry = readStoredTouch(LAST_TOUCH_STORAGE_KEY, nowMs, false);
  if (!lastEntry) {
    const seedSnap = !currentHasCampaign && !currentHasExternalReferrer && firstEntry.data
      ? {
          landing_page: firstEntry.data.landing_page,
          ...(firstEntry.data.referrer ? { referrer: firstEntry.data.referrer } : {}),
          ...(firstEntry.data.utm_source ? { utm_source: firstEntry.data.utm_source } : {}),
          ...(firstEntry.data.utm_medium ? { utm_medium: firstEntry.data.utm_medium } : {}),
          ...(firstEntry.data.utm_campaign ? { utm_campaign: firstEntry.data.utm_campaign } : {}),
          ...(firstEntry.data.utm_content ? { utm_content: firstEntry.data.utm_content } : {}),
          ...(firstEntry.data.utm_term ? { utm_term: firstEntry.data.utm_term } : {}),
          ...(firstEntry.data.fbclid ? { fbclid: firstEntry.data.fbclid } : {}),
          ...(firstEntry.data.ttclid ? { ttclid: firstEntry.data.ttclid } : {}),
          ...(firstEntry.data.gclid ? { gclid: firstEntry.data.gclid } : {}),
        }
      : current;
    lastEntry = writeStoredTouch(LAST_TOUCH_STORAGE_KEY, seedSnap, nowMs, false);
  } else if (currentHasCampaign) {
    lastEntry = writeStoredTouch(LAST_TOUCH_STORAGE_KEY, current, nowMs, false);
  } else if (currentHasExternalReferrer && current.referrer !== lastEntry.data.referrer) {
    lastEntry = writeStoredTouch(
      LAST_TOUCH_STORAGE_KEY,
      {
        landing_page: current.landing_page,
        referrer: current.referrer,
      },
      nowMs,
      false,
    );
  }

  const first = firstEntry.data;
  const last = lastEntry.data;
  const referralCode = readReferralCode();

  return {
    landing_path: current.landing_page,
    utm_source: last.utm_source,
    utm_medium: last.utm_medium,
    utm_campaign: last.utm_campaign,
    utm_content: last.utm_content,
    utm_term: last.utm_term,
    fbclid: last.fbclid,
    ttclid: last.ttclid,
    gclid: last.gclid,
    referrer: last.referrer,
    landing_page: last.landing_page,
    first_utm_source: first.utm_source,
    first_utm_medium: first.utm_medium,
    first_utm_campaign: first.utm_campaign,
    first_utm_content: first.utm_content,
    first_utm_term: first.utm_term,
    first_fbclid: first.fbclid,
    first_ttclid: first.ttclid,
    first_gclid: first.gclid,
    first_referrer: first.referrer,
    first_landing_page: first.landing_page,
    first_touch_at: first.first_touch_at,
    ...(referralCode ? { referral_code: referralCode } : {}),
  };
}

export function formatAttributionLine(a: PageAttribution): string {
  const bits = [
    a.landing_path ? `page=${a.landing_path}` : null,
    ...ATTRIBUTION_KEYS.map((k) => (a[k] ? `${k}=${a[k]}` : null)),
  ].filter((v): v is string => Boolean(v));
  return bits.length ? `Atribución: ${bits.join(" | ")}` : "";
}
