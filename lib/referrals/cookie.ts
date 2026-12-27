import { REFERRAL_COOKIE_MAX_AGE_SECONDS, REFERRAL_COOKIE_NAME } from "./constants";

const CODE_RE = /^[A-Za-z0-9_-]{4,16}$/;
const STORAGE_KEY = "pb_ref_v1";

export function normalizeReferralCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  if (!CODE_RE.test(code)) return null;
  return code;
}

export function referralCookieOptions() {
  return {
    name: REFERRAL_COOKIE_NAME,
    maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax" as const,
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
  };
}

function writeCookie(code: string, maxAge: number): void {
  if (typeof document === "undefined") return;
  const opts = referralCookieOptions();
  const secure = opts.secure ? "; Secure" : "";
  document.cookie = `${opts.name}=${encodeURIComponent(code)}; Max-Age=${maxAge}; Path=${opts.path}; SameSite=${opts.sameSite}${secure}`;
}

export function readBrowserReferralCode(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${REFERRAL_COOKIE_NAME}=([^;]*)`)
  );
  const fromCookie = normalizeReferralCode(match ? decodeURIComponent(match[1]) : null);
  if (fromCookie) return fromCookie;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; expiresAt?: unknown };
    const code = normalizeReferralCode(typeof parsed.code === "string" ? parsed.code : null);
    const expiresAt = typeof parsed.expiresAt === "number" ? parsed.expiresAt : 0;
    if (!code || Date.now() > expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    writeCookie(code, REFERRAL_COOKIE_MAX_AGE_SECONDS);
    return code;
  } catch {
    return null;
  }
}

export function writeBrowserReferralCode(raw: string): void {
  const code = normalizeReferralCode(raw);
  if (!code || typeof document === "undefined") return;
  writeCookie(code, REFERRAL_COOKIE_MAX_AGE_SECONDS);
  try {
    const payload = {
      code,
      expiresAt: Date.now() + REFERRAL_COOKIE_MAX_AGE_SECONDS * 1000,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* localStorage puede no estar disponible en modo privado estricto */
  }
}

export function clearBrowserReferralCode(): void {
  if (typeof document === "undefined") return;
  writeCookie("", 0);
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
