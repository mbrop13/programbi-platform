import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const COUPON_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function getGiftSecret(): string {
  return (
    process.env.GIFT_TOKEN_SECRET ||
    process.env.PAYMENT_CONFIRMATION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.MERCADOPAGO_WEBHOOK_SECRET ||
    "dev-local-gift-secret"
  );
}

function getAesKey(): Buffer {
  return createHash("sha256").update(`gift-aes:${getGiftSecret()}`).digest();
}

/**
 * Genera un token criptográfico de 192 bits (>= 128 bits) en base64url (32 caracteres).
 * No contiene ningún dato personal.
 */
export function generateGiftToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Hash SHA-256 hex del token para búsqueda e indexación en base de datos. */
export function hashGiftToken(token: string): string {
  return createHash("sha256").update(token.trim()).digest("hex");
}

/** Cifra el token con AES-256-GCM para poder reconstruir enlaces en confirmación/PDF/cron sin guardarlo plano. */
export function encryptGiftToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

/** Descifra un `token_ciphertext` generado por `encryptGiftToken`. */
export function decryptGiftToken(ciphertext: string): string | null {
  try {
    const parts = ciphertext.split(".");
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, "base64url");
    const tag = Buffer.from(tagB64, "base64url");
    const data = Buffer.from(dataB64, "base64url");
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = createDecipheriv("aes-256-gcm", getAesKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

/** Genera un código personal de cupón no adivinable (`REG-XXXX-XXXX-XXXX`). */
export function generateBuyerCouponCode(): string {
  const bytes = randomBytes(12);
  let raw = "";
  for (let i = 0; i < 12; i++) {
    raw += COUPON_ALPHABET[bytes[i] % COUPON_ALPHABET.length];
  }
  return `REG-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export type GiftActionPurpose = "cert" | "edit_recipient";

export function signGiftActionToken(
  giftId: string,
  purpose: GiftActionPurpose,
  ttlSeconds: number = 365 * 24 * 60 * 60
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = createHmac("sha256", getGiftSecret())
    .update(`action:${purpose}:${giftId}:${exp}`)
    .digest("base64url");
  return `${exp}.${sig}`;
}

export function verifyGiftActionToken(
  giftId: string,
  purpose: GiftActionPurpose,
  token: string
): boolean {
  if (!giftId || !token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  const sig = token.slice(dot + 1);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000) || !sig) {
    return false;
  }
  const expected = createHmac("sha256", getGiftSecret())
    .update(`action:${purpose}:${giftId}:${exp}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export const GIFT_VERIFIED_COOKIE_NAME = "pb_gift_verified";

/** Cookie httpOnly firmada de corta duración (2 horas) para que la activación no vuelva a pedir el correo. */
export function signGiftVerifiedCookie(
  tokenHash: string,
  ttlSeconds: number = 2 * 60 * 60
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = createHmac("sha256", getGiftSecret())
    .update(`verified:${tokenHash}:${exp}`)
    .digest("base64url");
  return `${tokenHash}.${exp}.${sig}`;
}

export function verifyGiftVerifiedCookie(
  cookieValue: string | undefined | null,
  expectedTokenHash: string
): boolean {
  if (!cookieValue || !expectedTokenHash) return false;
  const parts = cookieValue.split(".");
  if (parts.length !== 3) return false;
  const [hash, expStr, sig] = parts;
  if (hash !== expectedTokenHash) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000) || !sig) {
    return false;
  }
  const expected = createHmac("sha256", getGiftSecret())
    .update(`verified:${expectedTokenHash}:${exp}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
