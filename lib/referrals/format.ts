import { SITE_URL } from "@/lib/seo";

const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;

/** Solo permite rutas internas seguras para evitar open redirects en /r/[code]. */
export function safeReferralDestination(raw: string | null | undefined): string {
  if (!raw) return "/cursos";
  const value = raw.trim();
  if (!value || value.length > 200) return "/cursos";
  if (CONTROL_CHAR_RE.test(value)) return "/cursos";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/cursos";
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return "/cursos";
  if (value.includes("\\")) return "/cursos";
  return value;
}

/** Link corto de referido sin exigir registro previo. */
export function referralShortUrl(code: string, to?: string | null): string {
  const base = `${SITE_URL}/r/${encodeURIComponent(code.toUpperCase())}`;
  const cleanTo = safeReferralDestination(to);
  if (!to || cleanTo === "/cursos") return base;
  return `${base}?to=${encodeURIComponent(cleanTo)}`;
}

/** Alias retrocompatible: devuelve el link corto /r/CODIGO en vez de /registro. */
export function referralSignupUrl(code: string): string {
  return referralShortUrl(code);
}

export function whatsappShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function linkedinShareHref(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

const GENERIC_COMPANIES = new Set(["persona", "cuenta programbi"]);

/** Oculta el relleno que usamos cuando el referido no tiene empresa. */
export function referralCompanyLabel(company: string | null | undefined): string | null {
  const value = (company || "").trim();
  if (!value || GENERIC_COMPANIES.has(value.toLowerCase())) return null;
  return value;
}

export function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Math.trunc(amount));
}

export function formatClpCompact(amount: number): string {
  const n = Math.trunc(amount);
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1).replace(".", ",")}M`;
  }
  return formatClp(n);
}

export function formatDateCl(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeCl(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** RUT chileno: módulo 11. Acepta con o sin puntos/guión. */
export function isValidRut(raw: string): boolean {
  const clean = raw.replace(/\./g, "").replace(/-/g, "").trim().toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(clean)) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const rest = 11 - (sum % 11);
  const expected = rest === 11 ? "0" : rest === 10 ? "K" : String(rest);
  return dv === expected;
}

export function formatRut(raw: string): string {
  const clean = raw.replace(/\./g, "").replace(/-/g, "").trim().toUpperCase();
  if (clean.length < 2) return raw;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  const withDots = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${withDots}-${dv}`;
}

export function generateReferralCode(seed?: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  if (seed) {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    for (let i = 0; i < 6; i++) {
      out += alphabet[h % alphabet.length];
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    }
  } else {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (const b of bytes) out += alphabet[b % alphabet.length];
  }
  return `PB${out}`;
}

export function maskAccountNumber(num: string): string {
  const digits = num.replace(/\s/g, "");
  if (digits.length <= 4) return "••••";
  return `•••• ${digits.slice(-4)}`;
}
