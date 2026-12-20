import { NextResponse, type NextRequest } from "next/server";
import {
  AB_EXPERIMENTS, CONTROL, getExperimentPercent, INTERNAL_PATH, isVariant,
  parsePreview, PREVIEW, PREVIEW_HEADER, VISITOR, UUID, type AbVariant,
} from "./experiments";
import { applies, isBot, marketingPath } from "./eligibility";
import { previewProof, PROOF, readPreview, validSecret } from "./preview";

export function decide(opts: {
  eligible: boolean; bot: boolean; percent: number; cookie?: string;
  preview?: AbVariant; sample: number;
}) {
  const { eligible, bot, percent, cookie, preview, sample } = opts;
  if (!eligible || bot || (!preview && !percent)) return { ...CONTROL, write: false };
  if (preview) return { variant: preview, isPreview: true, inExperiment: true, write: false };
  const variant: AbVariant = percent === 100 ? "B" : isVariant(cookie) ? cookie :
    sample < percent / 100 ? "B" : "A";
  return { variant, isPreview: false, inExperiment: true, write: variant !== cookie };
}

const DAY = 86400;
const options = { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" } as const;

function privateResponse(response: NextResponse, noindex = false) {
  response.headers.set("Cache-Control", "private, no-store");
  if (noindex) response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

function cleanPreview(req: NextRequest, path: string | null, bot: boolean) {
  const url = req.nextUrl.clone();
  const raw = url.searchParams.get("ab_preview");
  const key = url.searchParams.get("ab_key");
  url.searchParams.delete("ab_preview");
  url.searchParams.delete("ab_key");
  const response = privateResponse(NextResponse.redirect(url, 307), true);
  response.headers.set("Referrer-Policy", "no-referrer");
  if (!path || bot) return response;
  const cookieOptions = { ...options, httpOnly: true, maxAge: DAY };
  if (raw === "reset" && (validSecret(key) || (!key && readPreview(req.cookies)))) {
    for (const name of [PREVIEW, PROOF]) {
      response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
    }
  } else if (raw && validSecret(key)) {
    const preview = parsePreview(raw);
    if (preview && applies(preview.experiment, path)) {
      response.cookies.set(PREVIEW, raw, cookieOptions);
      if (process.env.AB_PREVIEW_SECRET) {
        const expires = Date.now() + DAY * 1000;
        response.cookies.set(PROOF, expires + "." + previewProof(raw, expires), cookieOptions);
      }
    }
  }
  return response;
}

/** Solo las respuestas de paso se pueden reescribir. La sesión y los 301
 * preexistentes conservan sus cookies, destino, status y política de robots. */
export function applyAb(req: NextRequest, response: NextResponse) {
  const { pathname, searchParams } = req.nextUrl;
  const command = searchParams.has("ab_preview") || searchParams.has("ab_key");
  if (pathname === INTERNAL_PATH || pathname.startsWith(INTERNAL_PATH + "/")) {
    return privateResponse(new NextResponse(null, { status: 404 }), true);
  }
  if (!response.ok || response.headers.get("location")) {
    if (command) {
      const location = response.headers.get("location");
      if (location) {
        const url = new URL(location);
        url.searchParams.delete("ab_key");
        url.searchParams.delete("ab_preview");
        response.headers.set("location", url.href);
      }
      return privateResponse(response, true);
    }
    return response;
  }

  const spoofed = Array.from(req.headers.keys()).filter(key => key.startsWith("x-pbi-"));
  if (!command && !spoofed.length && !req.cookies.has(PREVIEW) &&
      !AB_EXPERIMENTS.some(getExperimentPercent)) return response;
  const path = marketingPath(pathname);
  const bot = isBot(req.headers.get("user-agent"));
  if (command && path) return cleanPreview(req, path, bot);
  if (command) response.headers.set("X-Robots-Tag", "noindex");
  const preview = readPreview(req.cookies);
  const writes: [string, AbVariant][] = [];
  const effective = new Map<string, string>();
  if (path && !bot) {
    for (const exp of AB_EXPERIMENTS) {
      if (!applies(exp, path)) continue;
      const percent = getExperimentPercent(exp);
      const cookie = req.cookies.get(exp.cookieName)?.value;
      const forced = preview?.experiment.id === exp.id ? preview.variant : undefined;
      if (!forced && (!percent || preview)) continue;
      const sample = !forced && percent < 100 && !isVariant(cookie)
        ? crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 : 0;
      const result = decide({ eligible: true, bot, percent, cookie, preview: forced, sample });
      effective.set(exp.requestHeader, result.variant);
      if (result.write) writes.push([exp.cookieName, result.variant]);
    }
  }
  if (!effective.size && !spoofed.length) return response;
  const headers = new Headers(req.headers);
  for (const name of spoofed) headers.delete(name);
  if (!effective.size) {
    // Supabase puede haber pasado un Cookie actualizado a NextResponse.next.
    const sanitized = NextResponse.next({ request: { headers } });
    response.headers.forEach((value, name) => {
      if (!name.startsWith("x-middleware-") && name !== "set-cookie") sanitized.headers.set(name, value);
    });
    for (const cookie of response.cookies.getAll()) sanitized.cookies.set(cookie);
    return sanitized;
  }
  effective.forEach((value, name) => headers.set(name, value));
  if (preview) headers.set(PREVIEW_HEADER, "1");
  const url = req.nextUrl.clone();
  // El segmento también separa el Router Cache de layouts entre asignaciones.
  const group = AB_EXPERIMENTS.map(exp => effective.get(exp.requestHeader) ?? "-").join("");
  url.pathname = INTERNAL_PATH + "/" + (preview ? "p" : "r") + group + (pathname === "/" ? "" : pathname);
  const rewritten = NextResponse.rewrite(url, { request: { headers } });
  if (!preview && !UUID.test(req.cookies.get(VISITOR)?.value ?? "")) {
    rewritten.cookies.set(VISITOR, crypto.randomUUID(), { ...options, httpOnly: true, maxAge: 30 * DAY });
  }
  for (const [name, variant] of writes) {
    rewritten.cookies.set(name, variant, { ...options, httpOnly: false, maxAge: 30 * DAY });
  }
  return privateResponse(rewritten, !!preview);
}
