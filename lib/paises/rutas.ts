import {
  esIsoPais,
  getPais,
  ISO_CHILE,
  normalizarPais,
  PAISES_CARPETA,
  SLUGS_CURSO,
} from "@/config/paises";
import { absoluteUrl } from "@/lib/seo";
import { esRutaNoindexPais } from "@/lib/paises/indexabilidad";
import { esRutaIndexablePais, esRutaNoindexGlobal } from "@/lib/seo/indexabilidad";
import { paisesConHubCalculadoras } from "@/config/recursos";

/** Rutas con versión por país. El resto (blog, empleos, comunidad, pago) no lleva carpeta. */
const RAICES = [
  "/cursos",
  "/guias",
  "/precios",
  "/faq",
  "/preguntas-frecuentes",
  "/curso-power-bi",
  "/curso-sql-online",
  "/curso-python",
  "/test-nivel",
  "/clase-gratis",
];

export function esRutaLocalizable(path: string): boolean {
  if (path === "/") return true;
  if (RAICES.some((raiz) => path === raiz)) return true;
  const partes = path.split("/").filter(Boolean);
  if (partes.length !== 2) return false;
  if (partes[0] === "test-nivel") return true;
  if (partes[0] === "cursos") {
    return (SLUGS_CURSO as readonly string[]).includes(partes[1]);
  }
  return false;
}

export function quitarPais(pathname: string): string {
  const partes = pathname.split("?")[0]?.split("#")[0] || "/";
  const seg = partes.split("/").filter(Boolean)[0];
  if (!seg || seg === ISO_CHILE || !esIsoPais(seg)) return partes || "/";
  const resto = partes.slice(seg.length + 1);
  return resto === "" ? "/" : resto;
}

export function paisDesdeRuta(pathname: string | null | undefined): string | null {
  const seg = (pathname || "/").split("?")[0]?.split("/").filter(Boolean)[0];
  if (!seg || seg === ISO_CHILE) return null;
  return esIsoPais(seg) ? seg : null;
}

/** Home, fichas, guías y el checkout. En estas rutas el país lo marca la URL, no localStorage. */
export function esRutaComercial(pathname: string | null | undefined): boolean {
  const limpio = quitarPais(pathname || "/");
  if (limpio === "/pago" || limpio.startsWith("/pago/")) return true;
  return esRutaLocalizable(limpio);
}

export function rutaLocal(iso: string | null | undefined, href: string): string {
  if (!href.startsWith("/")) return href;
  const pais = normalizarPais(iso);
  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const sinHash = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const queryAt = sinHash.indexOf("?");
  const query = queryAt >= 0 ? sinHash.slice(queryAt) : "";
  const path = queryAt >= 0 ? sinHash.slice(0, queryAt) : sinHash;
  if (!esRutaLocalizable(path)) return href;
  if (pais === ISO_CHILE) return href;
  const prefijo = path === "/" ? `/${pais}` : `/${pais}${path}`;
  return `${prefijo}${query}${hash}`;
}

export function cambiarPais(pathname: string, iso: string): string {
  const destino = normalizarPais(iso);
  const actual = paisDesdeRuta(pathname);
  const hashAt = pathname.indexOf("#");
  const hash = hashAt >= 0 ? pathname.slice(hashAt) : "";
  const sinHash = hashAt >= 0 ? pathname.slice(0, hashAt) : pathname;
  const queryAt = sinHash.indexOf("?");
  const query = queryAt >= 0 ? sinHash.slice(queryAt) : "";
  let path = queryAt >= 0 ? sinHash.slice(0, queryAt) : sinHash;
  if (actual) {
    path = path.slice(actual.length + 1);
    if (!path) path = "/";
  }
  if (!esRutaLocalizable(path)) {
    return destino === ISO_CHILE ? `/${query ? `?${query.slice(1)}` : ""}` : `/${destino}`;
  }
  return `${rutaLocal(destino, path)}${query}${hash}`;
}

/**
 * Hreflang recíproco SOLO entre versiones indexables.
 *
 * Reglas (WS10):
 * - Si la ruta no tiene versiones por país reales (blog, casos, landings de
 *   nicho), devuelve `{}`: no se inventan alternates que darían 404.
 * - Si la ruta es noindex/301 en todo el sitio (`/pago`, `/curso-power-bi`),
 *   devuelve `{}`.
 * - Solo entran países donde `esRutaIndexablePais()` es true (WS9 decide las
 *   variantes thin; WS6 deja fuera `/test-nivel` país; WS3 deja fuera
 *   `curso-power-bi` país).
 * - El conjunto es el mismo en todas las versiones (incluida Chile y
 *   `x-default`), por lo que la reciprocidad se cumple por construcción.
 * - Si no queda ninguna versión de país indexable, no se emite hreflang: un
 *   `x-default` solitario no aporta y confunde.
 */
export function hreflangDe(path: string): Record<string, string> {
  const ruta = quitarPais(path);
  if (esRutaNoindexGlobal(ruta) || !esRutaLocalizable(ruta)) return {};

  const paises = PAISES_CARPETA.filter(
    (pais) =>
      pais.iso !== ISO_CHILE &&
      esRutaIndexablePais(pais.iso, ruta) &&
      !esRutaNoindexPais(pais.iso, ruta)
  );
  if (paises.length === 0) return {};

  const chile = absoluteUrl(rutaLocal(ISO_CHILE, ruta));
  const languages: Record<string, string> = {
    "x-default": chile,
    [getPais(ISO_CHILE).idioma]: chile,
  };
  for (const pais of paises) {
    languages[pais.idioma] = absoluteUrl(rutaLocal(pais.iso, ruta));
  }
  return languages;
}

/** Hreflang recíproco únicamente entre los hubs `/calculadoras` publicados. */
export function hreflangCalculadoras(): Record<string, string> {
  const publicados = paisesConHubCalculadoras();
  if (publicados.length === 0) return {};
  const chile = absoluteUrl("/calculadoras");
  const languages: Record<string, string> = {};
  if (publicados.includes("cl")) {
    languages["x-default"] = chile;
    languages[getPais(ISO_CHILE).idioma] = chile;
  }
  for (const iso of publicados) {
    if (iso === "cl") continue;
    languages[getPais(iso).idioma] = absoluteUrl(`/${iso}/calculadoras`);
  }
  return languages;
}

export function localeOg(iso: string): string {
  return getPais(iso).idioma.replace("-", "_");
}

export function paramsCarpeta(): { pais: string }[] {
  return PAISES_CARPETA.map((pais) => ({ pais: pais.iso }));
}

export { PAISES_CARPETA };
