import assert from "node:assert/strict";
import test from "node:test";
import {
  analyticsDebugEnabled,
  captureUtmFromUrl,
  getStoredUtm,
  isInternalTraffic,
  isProductionAnalyticsHost,
  normalizeWhatsAppCtaPosition,
  trackCalculadoraUso,
  trackCtaCursoClick,
  trackDatosCarreraClick,
  trackDatosCsvDownload,
  trackDatosEmbedCopy,
  trackDatosEmbedView,
  trackEvent,
  trackCheckoutStart,
  trackPurchase,
  trackGenerateLead,
  trackGuiaCursoClick,
  trackLeadSubmit,
  trackPageView,
  trackWhatsAppClick,
} from "../../lib/analytics/marketing";
import { captureAndReadAttribution } from "../../lib/utm";

function createStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => void store.clear(),
  };
}

function setupBrowserEnv(opts: { hostname: string; pathname?: string; search?: string }) {
  const gtagCalls: unknown[][] = [];
  const beaconCalls: string[] = [];
  const storage = createStorage();
  const pathname = opts.pathname ?? "/datos/desempleo";
  const search = opts.search ?? "";

  const defineGlobal = (key: string, value: unknown) =>
    Object.defineProperty(globalThis, key, {
      value,
      configurable: true,
      writable: true,
    });

  defineGlobal("sessionStorage", storage);
  defineGlobal("localStorage", createStorage());
  defineGlobal("navigator", {
    sendBeacon: (url: string) => {
      beaconCalls.push(url);
      return true;
    },
  });
  defineGlobal("document", {
    cookie: "_ga=GA1.1.123456789.987654321; _ga_CSV91QJMMJ=GS2.1.s1700000000$o1",
    title: "Test Page",
    referrer: "",
    visibilityState: "visible",
    addEventListener: () => {},
  });
  defineGlobal("window", {
    location: {
      hostname: opts.hostname,
      pathname,
      search,
      origin: `https://${opts.hostname}`,
      href: `https://${opts.hostname}${pathname}${search}`,
    },
    dataLayer: [],
    gtag: (...args: unknown[]) => {
      gtagCalls.push(args);
    },
    __pbGtagLoaded: true,
    __pbGa4Init: true,
    __pbLastPageViewKey: `${pathname}${search}`,
    __pbLastPageViewAt: Date.now(),
    addEventListener: () => {},
  });

  return { gtagCalls, beaconCalls, storage };
}

test("el checkout conserva importe, artículos y una sola compra por transacción", () => {
  const { gtagCalls } = setupBrowserEnv({ hostname: "www.programbi.com", pathname: "/pago" });
  const order = { courseSlugs: ["power-bi"], value: 169000, currency: "CLP", pais: "cl" };
  for (let i = 0; i < 2; i++) {
    trackCheckoutStart(order);
    trackPurchase({ ...order, transactionId: "test-order" });
  }
  for (const name of ["begin_checkout", "purchase"]) {
    const hits = gtagCalls.filter(([type, event]) => type === "event" && event === name);
    assert.equal(hits.length, 1, name);
    const payload = hits[0][2] as Record<string, unknown>;
    assert.equal(payload.value, order.value);
    assert.equal(payload.currency, order.currency);
    assert.ok(Array.isArray(payload.items) && payload.items.length === 1);
    if (name === "purchase") assert.equal(payload.transaction_id, "test-order");
  }
});

test("isProductionAnalyticsHost permite solo www.programbi.com", () => {
  assert.equal(isProductionAnalyticsHost("www.programbi.com"), true);
  assert.equal(isProductionAnalyticsHost("WWW.PROGRAMBI.COM"), true);
  assert.equal(isProductionAnalyticsHost("localhost"), false);
  assert.equal(isProductionAnalyticsHost("127.0.0.1"), false);
  assert.equal(isProductionAnalyticsHost("programbi-git-feat.vercel.app"), false);
  assert.equal(isProductionAnalyticsHost("programbi.com"), false);
});

test("localhost y preview no disparan gtag ni sendBeacon", () => {
  for (const host of ["localhost", "127.0.0.1", "preview-123.vercel.app"]) {
    const { gtagCalls, beaconCalls } = setupBrowserEnv({ hostname: host, pathname: "/cursos/excel" });
    assert.equal(analyticsDebugEnabled(), false);
    trackGenerateLead({
      method: "form",
      form_name: "brochure_gate",
      course_slug: "excel",
      country: "cl",
    });
    trackWhatsAppClick({
      page: "/cursos/excel",
      course_slug: "excel",
      country: "cl",
      cta_position: "curso_hero",
    });
    assert.equal(gtagCalls.length, 0, `${host} no debe llamar gtag`);
    assert.equal(beaconCalls.length, 0, `${host} no debe llamar sendBeacon`);
  }
});

test("www.programbi.com envía generate_lead vía gtag con transport_type=beacon y sin _dbg", () => {
  const { gtagCalls, beaconCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/cursos/power-bi",
  });
  assert.equal(analyticsDebugEnabled(), false);

  trackGenerateLead({
    method: "form",
    form_name: "brochure_gate",
    course_slug: "power-bi",
    country: "co",
    page_path: "/co/cursos/power-bi",
    lead_type: "temario",
    lead_source: "brochure_gate",
  });

  // Dedupe: un segundo envío inmediato del mismo formulario/curso no debe disparar otro hit
  trackGenerateLead({
    method: "form",
    form_name: "brochure_gate",
    course_slug: "power-bi",
    country: "co",
    page_path: "/co/cursos/power-bi",
  });

  assert.equal(beaconCalls.length, 0);
  const leadCalls = gtagCalls.filter((c) => c[0] === "event" && c[1] === "generate_lead");
  assert.equal(leadCalls.length, 1);
  const payload = leadCalls[0][2] as Record<string, unknown>;
  assert.equal(payload.transport_type, "beacon");
  assert.equal(payload.form_id, "brochure_gate");
  assert.equal(payload.form_name, "brochure_gate");
  assert.equal(payload.course, "power-bi");
  assert.equal(payload.course_slug, "power-bi");
  assert.equal(payload.country, "co");
  assert.equal(payload.page_path, "/co/cursos/power-bi");
  assert.equal(payload._dbg, undefined);
});

test("www.programbi.com envía generate_lead aunque course_slug sea undefined", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/empresas",
  });

  trackGenerateLead({
    method: "form",
    form_name: "empresas_contact",
    country: "cl",
    page_path: "/empresas",
  });

  const leadCalls = gtagCalls.filter((c) => c[0] === "event" && c[1] === "generate_lead");
  assert.equal(leadCalls.length, 1);
  const payload = leadCalls[0][2] as Record<string, unknown>;
  assert.equal(payload.form_id, "empresas_contact");
  assert.equal(payload.page_path, "/empresas");
  assert.equal(payload.transport_type, "beacon");
});

test("www.programbi.com envía click_whatsapp con page_type explícito", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/guias/notebooklm-que-es-y-como-usarlo",
  });

  trackWhatsAppClick({
    page: "/guias/notebooklm-que-es-y-como-usarlo",
    course_slug: "gemini",
    country: "cl",
    cta_position: "guia_end",
  });

  const eventCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "click_whatsapp");
  assert.ok(eventCall, "Debe emitir evento click_whatsapp");
  const payload = eventCall[2] as Record<string, unknown>;
  assert.equal(payload.page_type, "guia");
  assert.equal(payload.course, "gemini");
  assert.equal(payload.country, "cl");
  assert.equal(payload.page_path, "/guias/notebooklm-que-es-y-como-usarlo");
  assert.equal(payload.debug_mode, undefined);
});

test("www.programbi.com?pb_ga_debug=1 habilita _dbg=1", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/cursos/sql-server",
    search: "?pb_ga_debug=1",
  });
  assert.equal(analyticsDebugEnabled(), true);

  trackGenerateLead({
    method: "form",
    form_name: "brochure_gate",
    course_slug: "sql-server",
    country: "cl",
  });

  const leadCalls = gtagCalls.filter((c) => c[0] === "event" && c[1] === "generate_lead");
  assert.equal(leadCalls.length, 1);
  const payload = leadCalls[0][2] as Record<string, unknown>;
  assert.equal(payload._dbg, 1);
});

test("isInternalTraffic bloquea sesiones desde search.google.com y ?pb_internal=1", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/cursos/power-bi",
    search: "?pb_internal=1",
  });
  assert.equal(isInternalTraffic(), true);
  trackGenerateLead({
    method: "form",
    form_name: "brochure_gate",
    course_slug: "power-bi",
    country: "cl",
  });
  assert.equal(gtagCalls.length, 0);
});

test("normalizeWhatsAppCtaPosition normaliza guia:*_whatsapp_alt a guia_cta", () => {
  assert.equal(normalizeWhatsAppCtaPosition("guia:plantilla-aguinaldo-excel_whatsapp_alt"), "guia_cta");
  assert.equal(normalizeWhatsAppCtaPosition("guia:calcular-gratificacion-excel_whatsapp_alt"), "guia_cta");
  assert.equal(normalizeWhatsAppCtaPosition("guia_top"), "guia_top");
  assert.equal(normalizeWhatsAppCtaPosition("guia_custom"), "guia_cta");
  assert.equal(normalizeWhatsAppCtaPosition("desconocido"), "otros");
});

test("helpers de datos emiten eventos GA4 con sus parámetros esperados", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/datos/carreras/mejor-pagadas",
  });

  trackDatosCarreraClick({
    ranking: "mejor-pagadas",
    carrera_slug: "medicina",
    posicion: 1,
    tipo: "u",
  });
  trackDatosCsvDownload({
    recurso: "mejor-pagadas",
  });
  trackDatosEmbedCopy({
    seccion: "carreras",
    recurso: "mejor-pagadas",
  });
  trackDatosEmbedView({
    seccion: "desempleo",
    recurso: "nacional",
    referrer_host: "ejemplo.cl",
  });
  trackCtaCursoClick({
    cta_location: "tecnologia_y_datos",
    ranking: "tecnologia-y-datos",
    course_slug: "power-bi",
    page_path: "/datos/carreras/tecnologia-y-datos",
  });

  const carreraCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "datos_carrera_click");
  assert.ok(carreraCall);
  assert.equal((carreraCall[2] as Record<string, unknown>).ranking, "mejor-pagadas");
  assert.equal((carreraCall[2] as Record<string, unknown>).carrera_slug, "medicina");
  assert.equal((carreraCall[2] as Record<string, unknown>).posicion, 1);
  assert.equal((carreraCall[2] as Record<string, unknown>).tipo, "u");

  const csvCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "datos_download");
  assert.ok(csvCall);
  assert.equal((csvCall[2] as Record<string, unknown>).formato, "csv");
  assert.equal((csvCall[2] as Record<string, unknown>).recurso, "mejor-pagadas");

  const embedCopyCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "datos_embed_copy");
  assert.ok(embedCopyCall);
  assert.equal((embedCopyCall[2] as Record<string, unknown>).seccion, "carreras");
  assert.equal((embedCopyCall[2] as Record<string, unknown>).recurso, "mejor-pagadas");

  const embedViewCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "datos_embed_view");
  assert.ok(embedViewCall);
  assert.equal((embedViewCall[2] as Record<string, unknown>).seccion, "desempleo");
  assert.equal((embedViewCall[2] as Record<string, unknown>).recurso, "nacional");
  assert.equal((embedViewCall[2] as Record<string, unknown>).referrer_host, "ejemplo.cl");

  const ctaCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "cta_curso_click");
  assert.ok(ctaCall);
  assert.equal((ctaCall[2] as Record<string, unknown>).cta_location, "tecnologia_y_datos");
  assert.equal((ctaCall[2] as Record<string, unknown>).ranking, "tecnologia-y-datos");
  assert.equal((ctaCall[2] as Record<string, unknown>).course_slug, "power-bi");
  assert.equal((ctaCall[2] as Record<string, unknown>).carrera_slug, undefined);
});

test("trackCalculadoraUso y trackGuiaCursoClick emiten eventos en guías", () => {
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/mx/guias/plantilla-aguinaldo-excel",
  });

  trackCalculadoraUso({
    calculadora: "aguinaldo-mx",
    pais: "mx",
  });
  trackGuiaCursoClick({
    guia_slug: "plantilla-aguinaldo-excel",
    course_slug: "excel",
    cta_location: "guia_end",
    pais: "mx",
    page_path: "/mx/guias/plantilla-aguinaldo-excel",
  });

  const calcCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "calculadora_uso");
  assert.ok(calcCall);
  assert.equal((calcCall[2] as Record<string, unknown>).calculadora, "aguinaldo-mx");
  assert.equal((calcCall[2] as Record<string, unknown>).pais, "mx");
  assert.equal((calcCall[2] as Record<string, unknown>).page_path, "/mx/guias/plantilla-aguinaldo-excel");

  const guiaCursoCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "cta_curso_click");
  assert.ok(guiaCursoCall);
  assert.equal((guiaCursoCall[2] as Record<string, unknown>).guia_slug, "plantilla-aguinaldo-excel");
  assert.equal((guiaCursoCall[2] as Record<string, unknown>).course_slug, "excel");
  assert.equal((guiaCursoCall[2] as Record<string, unknown>).cta_location, "guia_end");
  assert.equal((guiaCursoCall[2] as Record<string, unknown>).pais, "mx");
});

test("ttclid + gclid + fbclid + UTMs llegan intactos al evento de conversión y course_detail_card no pisa source", () => {
  const query =
    "?ttclid=E.C.P.123&gclid=Cj0KCQiA&fbclid=IwAR0&utm_source=tiktok&utm_medium=paid_social&utm_campaign=pbi_dic";
  const { gtagCalls } = setupBrowserEnv({
    hostname: "www.programbi.com",
    pathname: "/",
    search: query,
  });

  captureUtmFromUrl();
  const attr = captureAndReadAttribution();
  assert.equal(attr.ttclid, "E.C.P.123");
  assert.equal(attr.gclid, "Cj0KCQiA");
  assert.equal(attr.fbclid, "IwAR0");
  assert.equal(attr.utm_source, "tiktok");

  const stored = getStoredUtm();
  assert.equal(stored.ttclid, "E.C.P.123");
  assert.equal(stored.gclid, "Cj0KCQiA");
  assert.equal(stored.fbclid, "IwAR0");
  assert.equal(stored.utm_source, "tiktok");

  // Simular navegación interna a ficha de curso sin query string
  window.location.pathname = "/cursos/power-bi";
  window.location.search = "";
  window.location.href = "https://www.programbi.com/cursos/power-bi";
  trackPageView("/cursos/power-bi");

  trackLeadSubmit("personal", "course_detail_card", "power-bi", { country: "cl" });

  // Confirmar que ningún hit envía `source` reservado a gtag (solo `lead_source`)
  const rawEventCalls = gtagCalls.filter((c) => c[0] === "event");
  for (const call of rawEventCalls) {
    const payload = call[2] as Record<string, unknown>;
    assert.equal(payload.source, undefined, "Nunca debe enviarse `source` crudo a gtag");
  }

  const leadCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "generate_lead");
  assert.ok(leadCall, "Debe emitir generate_lead");
  const leadPayload = leadCall[2] as Record<string, unknown>;
  assert.equal(leadPayload.lead_source, "course_detail_card");
  assert.equal(leadPayload.ttclid, "E.C.P.123");
  assert.equal(leadPayload.gclid, "Cj0KCQiA");
  assert.equal(leadPayload.fbclid, "IwAR0");
  assert.equal(leadPayload.utm_source, "tiktok");
  assert.equal(leadPayload.utm_medium, "paid_social");
  assert.equal(leadPayload.utm_campaign, "pbi_dic");

  // Si un evento recibe `source` directamente, debe renombrarse a `lead_source`
  trackEvent("cta_click", { source: "course_detail_card", cta_label: "Test" });
  const ctaCall = gtagCalls.find((c) => c[0] === "event" && c[1] === "cta_click");
  assert.ok(ctaCall);
  assert.equal((ctaCall[2] as Record<string, unknown>).source, undefined);
  assert.equal((ctaCall[2] as Record<string, unknown>).lead_source, "course_detail_card");
});
