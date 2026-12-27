const STORAGE_KEY = "pb_first_touch_utm";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_ID_KEYS = ["gclid", "fbclid", "ttclid"] as const;
const ATTRIBUTION_KEYS = [...UTM_KEYS, ...CLICK_ID_KEYS] as const;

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
  referral_code?: string;
};

function pick(params: URLSearchParams, key: string, maxLen = 120): string | undefined {
  const v = params.get(key)?.trim();
  return v ? v.slice(0, maxLen) : undefined;
}

function fromSearch(search: string, path: string): PageAttribution {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(raw.replace(/\?/g, "&"));
  return {
    landing_path: path.slice(0, 256) || "/",
    utm_source: pick(params, "utm_source"),
    utm_medium: pick(params, "utm_medium"),
    utm_campaign: pick(params, "utm_campaign"),
    utm_content: pick(params, "utm_content"),
    utm_term: pick(params, "utm_term"),
    gclid: pick(params, "gclid", 200),
    fbclid: pick(params, "fbclid", 200),
    ttclid: pick(params, "ttclid", 200),
  };
}

function hasUtm(a: PageAttribution): boolean {
  return Boolean(
    a.utm_source ||
      a.utm_medium ||
      a.utm_campaign ||
      a.utm_content ||
      a.utm_term ||
      a.gclid ||
      a.fbclid ||
      a.ttclid,
  );
}

/** First-touch UTM: se guarda en sessionStorage y sobrevive navegación interna. */
export function captureAndReadAttribution(): PageAttribution {
  if (typeof window === "undefined") return { landing_path: "/" };

  const current = fromSearch(window.location.search, window.location.pathname);
  const attachRef = (base: PageAttribution): PageAttribution => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
      if (fromUrl && /^[A-Z0-9_-]{4,16}$/.test(fromUrl)) {
        return { ...base, referral_code: fromUrl };
      }
      const match = document.cookie.match(/(?:^|; )pb_ref=([^;]*)/);
      if (match) {
        const fromCookie = decodeURIComponent(match[1]).trim().toUpperCase();
        if (/^[A-Z0-9_-]{4,16}$/.test(fromCookie)) {
          return { ...base, referral_code: fromCookie };
        }
      }
      const rawRef = localStorage.getItem("pb_ref_v1");
      if (rawRef) {
        const parsed = JSON.parse(rawRef) as { code?: unknown; expiresAt?: unknown };
        if (
          typeof parsed.code === "string" &&
          typeof parsed.expiresAt === "number" &&
          Date.now() <= parsed.expiresAt &&
          /^[A-Z0-9_-]{4,16}$/.test(parsed.code)
        ) {
          return { ...base, referral_code: parsed.code };
        }
      }
    } catch {
      /* noop */
    }
    return base;
  };

  try {
    if (hasUtm(current)) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      return attachRef(current);
    }
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as PageAttribution;
      return attachRef({ ...stored, landing_path: current.landing_path });
    }
  } catch {
    /* sessionStorage puede fallar en iframe / modo estricto */
  }

  return attachRef(current);
}

export function formatAttributionLine(a: PageAttribution): string {
  const bits = [
    a.landing_path ? `page=${a.landing_path}` : null,
    ...ATTRIBUTION_KEYS.map((k) => (a[k] ? `${k}=${a[k]}` : null)),
  ].filter((v): v is string => Boolean(v));
  return bits.length ? `Atribución: ${bits.join(" | ")}` : "";
}
