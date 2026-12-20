import assert from "node:assert/strict";
import test, { afterEach, beforeEach } from "node:test";
import { NextRequest, NextResponse } from "next/server";
import { proxy } from "@/proxy";
import { REFERRAL_COOKIE_NAME } from "@/lib/referrals/constants";
import { conversionParams, firstExposure, measurable, registerAssignments } from "@/lib/ab/analytics";
import { attribution, insertAttributed } from "@/lib/ab/attribution";
import { applies, isBot, marketingPath } from "@/lib/ab/eligibility";
import { AB_EXPERIMENTS, getExperimentPercent, PREVIEW, PREVIEW_HEADER, VISITOR } from "@/lib/ab/experiments";
import { applyAb, decide } from "@/lib/ab/middleware";
import { PROOF } from "@/lib/ab/preview";
import { compare } from "@/lib/ab/stats";

const exp = AB_EXPERIMENTS[0];
const original = [exp.envPercentVar, "AB_PREVIEW_SECRET"].map(name => [name, process.env[name]] as const);
beforeEach(() => { for (const [name] of original) delete process.env[name]; });
afterEach(() => {
  for (const [name, value] of original) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

const chrome = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36";
const safari = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";
function request(path = "/", cookie = "", ua = chrome) {
  return new NextRequest("https://www.programbi.com" + path, { headers: { "user-agent": ua, cookie } });
}
const apply = (req: NextRequest) => applyAb(req, NextResponse.next());
const header = (res: NextResponse, name = exp.requestHeader) => res.headers.get("x-middleware-request-" + name);
const choice = (percent: number, cookie?: string, sample = 0.1) =>
  decide({ eligible: true, bot: false, percent, cookie, sample });

test("0 apaga incluso con B y no escribe cookies. 100 reemplaza A por B una vez", () => {
  for (const cookie of [undefined, "B"]) {
    assert.equal(choice(0, cookie).variant, "A");
    assert.equal(choice(0, cookie).write, false);
    const off = apply(request("/", exp.cookieName + "=" + cookie));
    assert.equal(off.cookies.getAll().length, 0);
    assert.equal(header(off), null);
    assert.equal(off.headers.get("x-middleware-rewrite"), null);
  }
  process.env[exp.envPercentVar] = "100";
  const first = apply(request("/", exp.cookieName + "=A"));
  assert.equal(header(first), "B");
  assert.equal(first.cookies.get(exp.cookieName)?.value, "B");
  assert.equal(first.cookies.get(exp.cookieName)?.maxAge, 2592000);
  assert.equal(first.headers.get("cache-control"), "private, no-store");
  assert.equal(choice(100, "B").write, false);
});

for (const p of [20, 50]) test("distribución del " + p + "%", () => {
  const values = new Uint32Array(20000);
  for (let i = 0; i < values.length; i += 10000) crypto.getRandomValues(values.subarray(i, i + 10000));
  const b = values.filter(x => choice(p, undefined, x / 2 ** 32).variant === "B").length;
  assert.ok(Math.abs(b / values.length - p / 100) < 0.02, String(b));
});

test("asignación persistente, inválida y límite estricto", () => {
  assert.equal(choice(20, "B", 0.99).variant, "B");
  assert.equal(choice(20, "A", 0).variant, "A");
  assert.equal(choice(20, "X").variant, "B");
  assert.equal(choice(20, "X", 0.2).variant, "A");
  assert.equal(choice(20, "X").write, true);
});

test("configuración ausente, inválida y deshabilitada", () => {
  assert.equal(getExperimentPercent(exp), 0);
  for (const raw of ["", "abc", "-5", "150", "1.5", "1e2", "20%"]) {
    process.env[exp.envPercentVar] = raw;
    assert.equal(getExperimentPercent(exp), 0);
  }
  process.env[exp.envPercentVar] = "20";
  assert.equal(getExperimentPercent(exp), 20);
  assert.equal(getExperimentPercent({ ...exp, enabled: false }), 0);
});

test("bots sin variante ni preview. Chrome y Safari móviles válidos", () => {
  process.env[exp.envPercentVar] = "100";
  for (const ua of ["Googlebot", "bingbot", "OAI-SearchBot", "PerplexityBot", "facebookexternalhit", "",
    "Claude-User", "WhatsApp", "Google-InspectionTool", "DuckAssistBot", "Slackbot", "BingPreview", "crawler"]) {
    assert.equal(isBot(ua), true);
    const res = apply(request("/", PREVIEW + "=" + exp.id + ":B", ua));
    assert.equal(header(res), null);
    assert.equal(res.cookies.getAll().length, 0);
  }
  for (const ua of [chrome, safari, chrome.replace("Pixel 7", "CUBOT")]) assert.equal(isBot(ua), false);
});

test("preview privado a 0, redirect limpio, persistencia y reset", async () => {
  const initial = await proxy(request("/mx?utm_source=x&ab_preview=redesign_2026:B&ab_key=y&ref=ABC123"));
  assert.equal(initial.status, 307);
  assert.equal(initial.headers.get("location"), "https://www.programbi.com/mx?utm_source=x&ref=ABC123");
  assert.equal(initial.headers.get("x-robots-tag"), "noindex");
  assert.equal(initial.cookies.get(PREVIEW)?.httpOnly, true);
  assert.equal(initial.cookies.get(REFERRAL_COOKIE_NAME)?.value, "ABC123");
  assert.equal(initial.cookies.get(PREVIEW)?.maxAge, 86400);
  const cookie = PREVIEW + "=" + initial.cookies.get(PREVIEW)?.value;
  const res = apply(request("/mx", cookie + "; " + exp.cookieName + "=A"));
  assert.equal(header(res), "B");
  assert.equal(header(res, PREVIEW_HEADER), "1");
  assert.equal(res.cookies.getAll().length, 0);
  const reset = apply(request("/?ab_preview=reset", cookie));
  assert.equal(reset.status, 307);
  assert.equal(reset.cookies.get(PREVIEW)?.maxAge, 0);
});

test("secreto, cookie manipulada y salida sin revelar la clave", () => {
  process.env.AB_PREVIEW_SECRET = "test-key";
  const path = "/?ab_preview=redesign_2026:B&ab_key=";
  const invalid = apply(request(path + "wrong"));
  assert.equal(invalid.cookies.has(PREVIEW), false);
  assert.equal(invalid.headers.get("location"), "https://www.programbi.com/");
  const valid = apply(request(path + "test-key"));
  const signed = [PREVIEW, PROOF].map(k => k + "=" + valid.cookies.get(k)?.value).join("; ");
  assert.equal(header(apply(request("/", signed))), "B");
  assert.equal(header(apply(request("/", signed.replace(":B", ":A")))), null);
  assert.equal(apply(request("/?ab_preview=reset", signed)).cookies.get(PREVIEW)?.maxAge, 0);
});

test("países, límites de segmentos y exclusiones incluso con 100%", () => {
  process.env[exp.envPercentVar] = "100";
  for (const path of ["/mx/cursos/power-bi", "/co/guias/abc", "/mx/datos/codigo"]) {
    assert.equal(marketingPath(path), path.slice(3));
    assert.equal(header(apply(request(path))), header(apply(request(path.slice(3)))));
  }
  const courses = { ...exp, routes: ["/cursos"] };
  assert.ok(applies(courses, "/cursos"));
  assert.ok(applies(courses, "/cursos/power-bi"));
  assert.ok(!applies(courses, "/cursos-online"));
  for (const path of ["/pago", "/mx/pago", "/admin", "/api/leads/create", "/auth/callback",
    "/login", "/comunidad", "/datos/carreras/embed/mapa", "/co/datos/desempleo/embed/nacional",
    "/_next/static", "/og", "/robots.txt", "/foo.png", "/referidos/app", "/regalo/comprar"]) {
    const res = apply(request(path));
    assert.equal(header(res), null, path);
    assert.equal(res.cookies.getAll().length, 0);
  }
});

test("no se puede inyectar un header ni navegar al destino interno", () => {
  const req = request();
  req.headers.set(exp.requestHeader, "B");
  req.headers.set(PREVIEW_HEADER, "1");
  req.headers.set("x-pbi-other", "malicious");
  const res = apply(req);
  for (const name of [exp.requestHeader, PREVIEW_HEADER, "x-pbi-other"]) assert.equal(header(res, name), null);
  assert.equal(apply(request("/pbi-render/pB")).status, 404);
});

test("se mantienen los redirects, bloqueo y robots del proxy", async () => {
  for (const prefix of ["cl", "en"]) {
    const res = await proxy(request("/" + prefix + "/cursos"));
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), "https://www.programbi.com/cursos");
  }
  assert.equal((await proxy(request("/login", "", "python-requests"))).status, 403);
  assert.equal((await proxy(request("/admin"))).headers.get("location"), "https://www.programbi.com/login");
  assert.match((await proxy(request("/pago"))).headers.get("x-robots-tag") ?? "", /noindex/);
});

test("sin medición en preview. Conversiones centrales y una exposición por sesión", () => {
  const assignments = { [exp.id]: { variant: "B" as const, isPreview: true, inExperiment: true } };
  const clear = registerAssignments(assignments);
  assert.deepEqual(measurable(assignments), []);
  assert.deepEqual(conversionParams("generate_lead"), {});
  assignments[exp.id].isPreview = false;
  for (const event of ["generate_lead", "click_whatsapp", "begin_checkout", "purchase", "datos_download", "herramienta_view"]) {
    assert.deepEqual(conversionParams(event), { ab_experiment: exp.id, ab_variant: "B" });
  }
  assert.deepEqual(conversionParams("page_view"), {});
  assert.equal(firstExposure(exp.id), true);
  assert.equal(firstExposure(exp.id), false);
  clear();
  assert.deepEqual(conversionParams("purchase"), {});
});

test("API sin atribución en 0 o preview, 100 fuerza B, split solo cookie válida", () => {
  const cookies = request("/", exp.cookieName + "=A; pbi_device=mobile").cookies;
  assert.equal(attribution(cookies, chrome), null);
  process.env[exp.envPercentVar] = "100";
  assert.equal(attribution(cookies, chrome)?.ab_variant, "B");
  assert.equal(attribution(request("/", PREVIEW + "=redesign_2026:B").cookies, chrome), null);
  process.env[exp.envPercentVar] = "20";
  assert.equal(attribution(cookies, chrome)?.ab_variant, "A");
  assert.equal(attribution(cookies, chrome)?.device_type, "mobile");
  assert.equal(attribution(cookies, chrome, new Headers({ [exp.requestHeader]: "B" }))?.ab_variant, "B");
  assert.equal(attribution(request("/", exp.cookieName + "=X").cookies, chrome), null);
  assert.equal(attribution(request().cookies, chrome), null);
});

test("reintento sin campos A/B preserva pricing y no duplica errores de red", async () => {
  process.env[exp.envPercentVar] = "20";
  const req = request("/api/mp/create", exp.cookieName + "=A; " + VISITOR + "=" + crypto.randomUUID());
  req.headers.set(exp.requestHeader, "B");
  const saved: Record<string, unknown>[] = [];
  const base = { pricing_variant: "gate" };
  const result = await insertAttributed(req, base, async row => {
    saved.push(row);
    return { error: saved.length === 1 ? { code: "PGRST204", message: "ab_variant" } : null };
  });
  assert.equal(result.error, null);
  assert.equal(saved[0].ab_variant, "A");
  assert.deepEqual(saved[1], base);
  await insertAttributed(req, base, async row => { saved.push(row); return { error: { message: "timeout" } }; });
  assert.equal(saved.length, 3);
});

test("z bilateral, lift, intervalo y muestra insuficiente", () => {
  const a = { exposed: 1000, converted: 100 };
  const b = { exposed: 1000, converted: 150 };
  const result = compare(a, b, 14);
  assert.equal(result.warning, null);
  assert.ok(Math.abs(result.z! - 3.380617) < 0.00001);
  assert.ok(Math.abs(result.p! - 0.000723) < 0.00001);
  assert.ok(Math.abs(result.lift! - 50) < 1e-8);
  assert.ok(Math.abs(result.ci95![0] - 0.021094) < 0.00001);
  assert.equal(compare(a, b, 13).warning, "muestra insuficiente");
  assert.equal(compare({ ...a, converted: 99 }, b, 14).warning, "muestra insuficiente");
  assert.equal(compare({ exposed: 0, converted: 0 }, b, 20).p, null);
  assert.equal(compare(a, a, 14).p, 1);
});
