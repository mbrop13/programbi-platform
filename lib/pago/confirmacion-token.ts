import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60;

function getConfirmationSecret(): string {
  return (
    process.env.PAYMENT_CONFIRMATION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.MERCADOPAGO_WEBHOOK_SECRET ||
    "dev-local-confirm-secret"
  );
}

function signPayload(orderId: string, exp: number): string {
  return createHmac("sha256", getConfirmationSecret())
    .update(`${orderId}.${exp}`)
    .digest("base64url");
}

/**
 * Emite un token HMAC temporal ligado al número de orden para que el comprador
 * pueda ver su confirmación personalizada sin exponer datos ante IDOR.
 */
export function signOrderConfirmationToken(
  orderId: string,
  ttlSeconds: number = DEFAULT_TTL_SECONDS
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = signPayload(orderId, exp);
  return `${exp}.${sig}`;
}

/** Valida firma y vigencia del token de confirmación de orden. */
export function verifyOrderConfirmationToken(orderId: string, token: string): boolean {
  if (!orderId || !token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const expStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000) || !sig) {
    return false;
  }

  const expected = signPayload(orderId, exp);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Preserva el JSON de carrito/país/moneda en `payments.payment_method` agregando `method`. */
export function mergePaymentMethodMetadata(rawExisting: unknown, method: string): string {
  try {
    if (typeof rawExisting === "string" && rawExisting.trim().startsWith("{")) {
      const parsed = JSON.parse(rawExisting) as Record<string, unknown>;
      return JSON.stringify({ ...parsed, method });
    }
    if (rawExisting && typeof rawExisting === "object") {
      return JSON.stringify({ ...(rawExisting as Record<string, unknown>), method });
    }
  } catch {
    /* Si no es JSON válido, devolver el método plano */
  }
  return method;
}
