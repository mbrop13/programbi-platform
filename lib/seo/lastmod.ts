import { esIsoPais } from "@/config/paises";

/**
 * Fechas reales de última modificación para el sitemap.
 *
 * Cada fecha es el día del último commit que tocó el archivo de la página o sus
 * datos propios (`git log -1 --format=%cs -- <archivo>`).
 *
 * No se usa `new Date()` ni una fecha común de despliegue: si una ruta no
 * tiene una fecha de edición conocida, `lastmodDe()` devuelve `undefined` para
 * que el sitemap omita `<lastmod>` en lugar de publicar una fecha inventada o
 * repetida en bloque.
 */

/** Fecha de `lib/data/courses.ts`: contenido base de fichas de curso en Chile. */
const LASTMOD_CURSOS = "2026-12-01";

/** Rutas de Chile y páginas compartidas con fecha real conocida. */
const LASTMOD: Record<string, string> = {
  "/": "2026-11-17",
  "/empresas": "2026-12-04",
  "/empresas/diagnostico": "2026-11-10",
  "/empresas/calculadora-capacitacion": "2026-11-10",
  "/implementacion-power-bi": "2026-12-02",
  "/migrar-excel-a-power-bi": "2026-12-02",
  "/por-que-fallan-proyectos-power-bi": "2026-12-02",
  "/curso-power-bi-vs-pack-adopcion": "2026-12-02",
  "/power-bi-mineria-chile": "2026-11-26",
  "/cursos": "2026-12-11",
  "/regalo": "2026-12-16",
  "/precios": "2026-11-26",
  "/plantillas": "2026-11-19",
  "/simulador-pl-300": "2026-11-19",
  "/herramientas": "2026-12-10",
  "/herramientas/excel-a-dax": "2026-12-10",
  "/sueldos-analista-datos-chile": "2026-12-11",
  "/verificar-certificado": "2026-11-14",
  "/test-nivel": "2026-11-14",
  "/nosotros": "2026-11-19",
  "/power-bi-para-finanzas": "2026-11-05",
  "/power-bi-sql-server-python": "2026-11-05",
  "/capacitacion-empresas": "2026-11-05",
  "/casos": "2026-11-24",
  "/profesores": "2026-11-14",
  "/referidos": "2026-09-06",
  "/referidos/terminos": "2026-09-06",
  "/glosario": "2026-11-14",
  "/blog": "2026-11-19",
  "/versus": "2026-11-14",
  "/us/miami": "2026-12-02",
  "/empleos": "2026-11-24",
  "/empleos/talento": "2026-11-24",
  "/empleos/para-empresas": "2026-11-24",
  "/privacidad": "2026-09-12",
  "/terminos": "2026-11-03",
  "/guias": "2026-11-21",
  "/preguntas-frecuentes": "2026-11-14",
  "/cursos/power-bi": "2026-12-11",
  "/cursos/python": "2026-12-11",
  "/cursos/analisis-de-datos": "2026-12-11",
  "/cursos/claude": "2026-12-11",
  "/cursos/mercado-financiero": "2026-12-11",
  "/cursos/analitica-mineria": "2026-12-11",
};

/** Rutas con fecha real específica por país (ediciones comprobadas). */
const LASTMOD_EXACTO: Record<string, string> = {
  "/pe/cursos": "2026-12-11",
  "/co/cursos/power-bi": "2026-12-11",
  "/co/guias": "2026-12-11",
  "/pe/guias": "2026-12-11",
  "/mx/guias": "2026-12-11",
  "/uy/guias": "2026-12-11",
  "/py/guias": "2026-12-11",
  "/ar/guias": "2026-12-11",
  "/mx/cursos/analisis-de-datos": "2026-12-11",
  "/ar/cursos/analisis-de-datos": "2026-12-11",
};

function normalizarRuta(path: string): string {
  const sinQuery = (path.split("?")[0] ?? "/").split("#")[0] ?? "/";
  const limpio = sinQuery.replace(/^\/+|\/+$/g, "");
  return limpio ? `/${limpio}` : "/";
}

function fechaDeRuta(ruta: string): string | undefined {
  const exacta = LASTMOD_EXACTO[ruta];
  if (exacta) return exacta;
  const propia = LASTMOD[ruta];
  if (propia) return propia;
  // Fichas de curso en raíz (Chile): comparten lib/data/courses.ts.
  if (ruta.startsWith("/cursos/")) return LASTMOD_CURSOS;
  // Plantillas en raíz: comparten lib/data/plantillas.ts.
  if (ruta.startsWith("/plantillas/")) return "2026-11-19";
  // Perfiles del equipo: la fecha la marca lib/data/equipo.ts.
  if (ruta.startsWith("/profesores/")) return LASTMOD["/profesores"];
  return undefined;
}

/**
 * Devuelve la fecha ISO `YYYY-MM-DD` real de una ruta del sitemap, o
 * `undefined` si no tiene fecha de edición propia conocida (en ese caso
 * el sitemap omite `<lastmod>`).
 */
export function lastmodDe(path: string): string | undefined {
  const ruta = normalizarRuta(path);
  const propia = fechaDeRuta(ruta);
  if (propia) return propia;

  const [primero] = ruta.slice(1).split("/");
  if (esIsoPais(primero)) {
    // Las rutas localizadas sin fecha propia conocida omiten lastmod
    // para no publicar una fecha común en bloque.
    return undefined;
  }

  return undefined;
}
