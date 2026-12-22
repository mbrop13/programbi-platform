// Límites de los formularios públicos que envían correo.
// Usa Upstash si está configurado; si no, memoria (ver lib/rate-limit.ts).

import { createHash } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";

/** Holgado para oficinas que comparten IP. */
export async function isFormIpLimited(ip: string, form: string): Promise<boolean> {
  const minute = await rateLimit(`form:${form}:${ip}:min`, { maxRequests: 10, windowSeconds: 60 });
  if (!minute.allowed) return true;
  const hour = await rateLimit(`form:${form}:${ip}:hour`, { maxRequests: 60, windowSeconds: 3600 });
  return !hour.allowed;
}

/** Tope de correos automáticos por destinatario, venga de la IP que venga. */
export async function canEmailRecipient(email: string, kind: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase().replace(/\+[^@]*(?=@)/, "");
  const id = createHash("sha256").update(normalized).digest("hex").slice(0, 32);
  const hour = await rateLimit(`mail:${kind}:${id}:hour`, { maxRequests: 5, windowSeconds: 3600 });
  if (!hour.allowed) return false;
  const day = await rateLimit(`mail:${kind}:${id}:day`, { maxRequests: 15, windowSeconds: 86400 });
  return day.allowed;
}
