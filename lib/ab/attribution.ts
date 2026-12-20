import type { NextRequest } from "next/server";
import { AB_EXPERIMENTS, getExperimentPercent, isVariant, UUID, VISITOR, type Device, type AbExperiment } from "./experiments";
import { isBot } from "./eligibility";
import { readPreview, type CookieReader } from "./preview";

export function visitorId(cookies: CookieReader) {
  const value = cookies.get(VISITOR)?.value;
  return value && UUID.test(value) ? value : null;
}

export function deviceType(raw: unknown): Device | null {
  return raw === "mobile" || raw === "desktop" ? raw : null;
}

// Solo un Server Component detrás del proxy puede pasar headers internos.
// Los Route Handlers de /api no confían en los headers de la solicitud.
export function attribution(cookies: CookieReader, ua: string | null, internal?: Headers, only?: AbExperiment) {
  try {
    if (isBot(ua) || readPreview(cookies)) return null;
    for (const exp of only ? [only] : AB_EXPERIMENTS) {
      const percent = getExperimentPercent(exp);
      if (!percent) continue;
      const header = internal?.get(exp.requestHeader);
      const variant = percent === 100 ? "B" : isVariant(header) ? header : cookies.get(exp.cookieName)?.value;
      if (isVariant(variant)) return {
        ab_experiment: exp.id, ab_variant: variant, ab_visitor_id: visitorId(cookies),
        device_type: deviceType(cookies.get("pbi_device")?.value),
      };
    }
  } catch { /* Una cookie dañada no debe interrumpir el pago. */ }
  return null;
}

type InsertResult = { error: null | { code?: string; message?: string } };
export async function insertAttributed<T extends object, R extends InsertResult>(
  req: NextRequest, row: T, insert: (payload: T) => PromiseLike<R>,
): Promise<R> {
  const fields = attribution(req.cookies, req.headers.get("user-agent"));
  if (!fields) return insert(row);
  const result = await insert({ ...row, ...fields });
  const error = result.error;
  if (!error) return result;
  const message = error.message ?? "";
  // No repetir errores ambiguos de transporte: el primer INSERT podría haber llegado.
  if (/\b(ab_experiment|ab_variant|ab_visitor_id|device_type)\b/i.test(message) ||
      (!message.includes("pricing_variant") && ["42703", "PGRST204"].includes(error.code ?? ""))) {
    return insert(row);
  }
  return result;
}
