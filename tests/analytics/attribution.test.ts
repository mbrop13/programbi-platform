import assert from "node:assert/strict";
import test from "node:test";
import {
  extractAttributionColumns,
  sanitizeClickId,
  sanitizeLandingPage,
  sanitizeReferrer,
  sanitizeUtmValue,
} from "../../lib/attribution";
import {
  captureAndReadAttribution,
  resetAttributionMemoryForTests,
} from "../../lib/utm";
import { resolverCursoRelacionadoGuia } from "../../lib/guias/curso-relacionado";
import { trackClickCtaGuiaCurso } from "../../lib/analytics/marketing";

function createStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => void store.clear(),
  };
}

function createThrowingStorage() {
  const fail = () => {
    throw new Error("SecurityError: storage disabled");
  };
  return {
    getItem: fail,
    setItem: fail,
    removeItem: fail,
    clear: fail,
  };
}

function setupBrowser(opts: {
  hostname?: string;
  pathname?: string;
  search?: string;
  referrer?: string;
  throwStorage?: boolean;
}) {
  resetAttributionMemoryForTests();
  const gtagCalls: unknown[][] = [];
  const hostname = opts.hostname ?? "www.programbi.com";
  const pathname = opts.pathname ?? "/";
  const search = opts.search ?? "";

  const defineGlobal = (key: string, value: unknown) =>
    Object.defineProperty(globalThis, key, {
      value,
      configurable: true,
      writable: true,
    });

  defineGlobal("sessionStorage", opts.throwStorage ? createThrowingStorage() : createStorage());
  defineGlobal("localStorage", opts.throwStorage ? createThrowingStorage() : createStorage());
  defineGlobal("document", {
    cookie: "",
    title: "Test",
    referrer: opts.referrer ?? "",
    visibilityState: "visible",
    addEventListener: () => {},
  });
  defineGlobal("window", {
    location: {
      hostname,
      pathname,
      search,
      origin: `https://${hostname}`,
      href: `https://${hostname}${pathname}${search}`,
    },
    localStorage: globalThis.localStorage,
    sessionStorage: globalThis.sessionStorage,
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

  return { gtagCalls };
}

test("captura inicial guarda primer y último toque, limpia query string y descarta referrer interno", () => {
  const t0 = Date.UTC(2026, 11, 1, 12, 0, 0);
  setupBrowser({
    pathname: "/mx/guias/plantilla-aguinaldo-excel",
    search:
      "?utm_source=tiktok&utm_medium=paid_social&utm_campaign=camp1&utm_content=ad1&utm_term=aguinaldo&ttclid=TT123&fbclid=FB123&gclid=GC123",
    referrer: "https://www.google.com/search?q=aguinaldo+excel",
  });

  const firstRead = captureAndReadAttribution(t0);
  assert.equal(firstRead.utm_source, "tiktok");
  assert.equal(firstRead.utm_medium, "paid_social");
  assert.equal(firstRead.utm_campaign, "camp1");
  assert.equal(firstRead.utm_content, "ad1");
  assert.equal(firstRead.utm_term, "aguinaldo");
  assert.equal(firstRead.ttclid, "TT123");
  assert.equal(firstRead.fbclid, "FB123");
  assert.equal(firstRead.gclid, "GC123");
  assert.equal(firstRead.referrer, "https://www.google.com/search");
  assert.equal(firstRead.landing_page, "/mx/guias/plantilla-aguinaldo-excel");

  assert.equal(firstRead.first_utm_source, "tiktok");
  assert.equal(firstRead.first_ttclid, "TT123");
  assert.equal(firstRead.first_referrer, "https://www.google.com/search");
  assert.equal(firstRead.first_landing_page, "/mx/guias/plantilla-aguinaldo-excel");
  assert.equal(firstRead.first_touch_at, new Date(t0).toISOString());

  // Navegación interna: NO pisa ni último toque ni primer toque
  window.location.pathname = "/mx/cursos/excel";
  window.location.search = "";
  Object.defineProperty(globalThis.document, "referrer", {
    value: "https://www.programbi.com/mx/guias/plantilla-aguinaldo-excel?foo=bar",
    configurable: true,
  });

  const internalRead = captureAndReadAttribution(t0 + 60_000);
  assert.equal(internalRead.landing_path, "/mx/cursos/excel");
  assert.equal(internalRead.utm_source, "tiktok");
  assert.equal(internalRead.landing_page, "/mx/guias/plantilla-aguinaldo-excel");
  assert.equal(internalRead.referrer, "https://www.google.com/search");
  assert.equal(internalRead.first_utm_source, "tiktok");
  assert.equal(internalRead.first_landing_page, "/mx/guias/plantilla-aguinaldo-excel");
});

test("primer toque persiste 30 días ante campaña nueva; último toque se actualiza y ambos caducan tras 30 días", () => {
  const t0 = Date.UTC(2026, 11, 1, 12, 0, 0);
  setupBrowser({
    pathname: "/guias/f29-iva-excel",
    search: "?utm_source=tiktok&utm_campaign=camp1&ttclid=TT1",
    referrer: "https://www.tiktok.com/@programbi?lang=es",
  });

  captureAndReadAttribution(t0);

  // Nueva campaña al día 5
  const day5 = t0 + 5 * 24 * 60 * 60 * 1000;
  window.location.pathname = "/co/cursos/power-bi";
  window.location.search = "?utm_source=meta&utm_medium=cpc&utm_campaign=camp2&fbclid=FB999";
  Object.defineProperty(globalThis.document, "referrer", {
    value: "https://l.facebook.com/l.php?u=abc",
    configurable: true,
  });

  const afterNewCampaign = captureAndReadAttribution(day5);
  assert.equal(afterNewCampaign.first_utm_source, "tiktok");
  assert.equal(afterNewCampaign.first_utm_campaign, "camp1");
  assert.equal(afterNewCampaign.first_ttclid, "TT1");
  assert.equal(afterNewCampaign.first_landing_page, "/guias/f29-iva-excel");
  assert.equal(afterNewCampaign.first_touch_at, new Date(t0).toISOString());

  assert.equal(afterNewCampaign.utm_source, "meta");
  assert.equal(afterNewCampaign.utm_campaign, "camp2");
  assert.equal(afterNewCampaign.fbclid, "FB999");
  assert.equal(afterNewCampaign.ttclid, undefined);
  assert.equal(afterNewCampaign.landing_page, "/co/cursos/power-bi");

  // Expiración a los 31 días: primer toque se reemplaza
  const day31 = t0 + 31 * 24 * 60 * 60 * 1000;
  window.location.pathname = "/pe/cursos/sql-server";
  window.location.search = "?utm_source=google&utm_campaign=search_sql&gclid=GC777";
  Object.defineProperty(globalThis.document, "referrer", {
    value: "https://www.google.com/",
    configurable: true,
  });

  const afterExpiry = captureAndReadAttribution(day31);
  assert.equal(afterExpiry.first_utm_source, "google");
  assert.equal(afterExpiry.first_gclid, "GC777");
  assert.equal(afterExpiry.first_landing_page, "/pe/cursos/sql-server");
  assert.equal(afterExpiry.first_touch_at, new Date(day31).toISOString());
  assert.equal(afterExpiry.utm_source, "google");
});

test("modo privado (localStorage bloqueado) no lanza error y conserva atribución en memoria", () => {
  setupBrowser({
    pathname: "/guias/f29-iva-excel",
    search: "?utm_source=tiktok&ttclid=TT_PRIVATE",
    throwStorage: true,
  });

  const first = captureAndReadAttribution();
  assert.equal(first.utm_source, "tiktok");
  assert.equal(first.ttclid, "TT_PRIVATE");

  window.location.pathname = "/cursos/excel";
  window.location.search = "";
  const second = captureAndReadAttribution();
  assert.equal(second.utm_source, "tiktok");
  assert.equal(second.first_ttclid, "TT_PRIVATE");
});

test("sanitización recorta longitudes, elimina caracteres de control e ignora dominios internos", () => {
  assert.equal(sanitizeUtmValue(`  ${"a".repeat(150)}\u0000\n `)?.length, 120);
  assert.equal(sanitizeUtmValue("   \u0007  "), null);
  assert.equal(sanitizeClickId(` ${"b".repeat(300)}\r\n`)?.length, 256);
  assert.equal(sanitizeLandingPage("https://www.programbi.com/mx/guias/x?utm=1#top"), "/mx/guias/x");
  assert.equal(sanitizeLandingPage("guias/test?a=1"), "/guias/test");
  assert.equal(sanitizeReferrer("https://programbi.com/cursos/excel"), null);
  assert.equal(sanitizeReferrer("https://www.programbi.com/guias/f29-iva-excel"), null);
  assert.equal(
    sanitizeReferrer("https://www.google.com/search?q=secret-query"),
    "https://www.google.com/search",
  );

  const cols = extractAttributionColumns({
    utm_source: "  tiktok\u0000 ",
    fbclid: 12345,
    first_touch_at: "not-a-date",
    attribution: {
      utm_campaign: "desde_nested",
      landing_page: "/ar/guias/aguinaldo-sac?foo=1",
    },
  });
  assert.equal(cols.utm_source, "tiktok");
  assert.equal(cols.utm_campaign, "desde_nested");
  assert.equal(cols.landing_page, "/ar/guias/aguinaldo-sac");
  assert.equal(cols.fbclid, null);
  assert.equal(cols.first_touch_at, null);
});

test("resolverCursoRelacionadoGuia mapea temas y respeta prefijo de país", () => {
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "f29-iva-excel", pais: "cl" }).href,
    "/cursos/excel",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "plantilla-aguinaldo-excel", pais: "mx" }).href,
    "/mx/cursos/excel",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "prima-de-servicios-colombia", pais: "co" }).href,
    "/co/cursos/excel",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "funciones-dax-pl-300", pais: "pe" }).href,
    "/pe/cursos/power-bi",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "claude-para-contadores", pais: "ar" }).href,
    "/ar/cursos/claude",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "notebooklm-guia", pais: "cl" }).slug,
    "ia-productividad",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "consultas-sql-ejemplos", pais: "cl" }).slug,
    "sql-server",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ slug: "python-pandas-guia", pais: "cl" }).slug,
    "python",
  );
  assert.equal(
    resolverCursoRelacionadoGuia({ courseSlug: "general", slug: "guia-sin-tema", pais: "mx" }).href,
    "/mx/cursos/analisis-de-datos",
  );
});

test("trackClickCtaGuiaCurso emite click_cta_guia_curso con los 4 parámetros en los 3 placements", () => {
  const { gtagCalls } = setupBrowser({
    hostname: "www.programbi.com",
    pathname: "/mx/guias/plantilla-aguinaldo-excel",
  });

  const placements = ["sidebar_desktop", "sticky_mobile", "post_download"] as const;
  for (const placement of placements) {
    trackClickCtaGuiaCurso({
      course_slug: "excel",
      guide_slug: "plantilla-aguinaldo-excel",
      country: "mx",
      placement,
    });
  }

  const hits = gtagCalls.filter((c) => c[0] === "event" && c[1] === "click_cta_guia_curso");
  assert.equal(hits.length, 3);
  placements.forEach((placement, idx) => {
    const payload = hits[idx][2] as Record<string, unknown>;
    assert.equal(payload.course_slug, "excel");
    assert.equal(payload.guide_slug, "plantilla-aguinaldo-excel");
    assert.equal(payload.country, "mx");
    assert.equal(payload.placement, placement);
  });
});
