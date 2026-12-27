import { textoCuotas } from "@/config/cuotas";
import { SLUGS_CURSO, normalizarPais, type SlugCurso } from "@/config/paises";
import { courses } from "@/lib/data/courses";
import { rutaFichaCurso } from "@/lib/guias/curso";

export type CursoRelacionadoGuia = {
  slug: SlugCurso;
  nombre: string;
  descripcionCorta: string;
  horas: number;
  country: string;
  href: string;
  cuotasTexto: string;
  buildWhatsAppText: (
    guideTitle: string,
    guideSlug: string,
    contexto?: "guia" | "post_descarga",
  ) => string;
};

const VALID_COURSE_SLUGS = new Set<string>(SLUGS_CURSO);

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const EXCEL_KEYWORDS = [
  "excel",
  "f29",
  "libro de remuneraciones",
  "remuneraciones",
  "liquidacion",
  "liquidaciones",
  "aguinaldo",
  "gratificacion",
  "prima de servicios",
  "finiquito",
  "operacion renta",
  "conciliacion bancaria",
  "nomina",
  "planilla",
  "boleta",
  "honorarios",
  "vacaciones",
  "cesantias",
  "isr",
  "ptu",
  "cts",
  "sueldo",
  "alquiler",
  "arriendo",
];

function inferirCursoSlug(texto: string): SlugCurso {
  if (!texto) return "analisis-de-datos";

  if (/\b(power bi|dax|pl 300|pl300)\b/.test(texto)) {
    return "power-bi";
  }
  if (/\bclaude\b/.test(texto)) {
    return "claude";
  }
  if (/\bcopilot\b/.test(texto)) {
    return "copilot";
  }
  if (/\b(notebooklm|chatgpt|gemini|prompts?|inteligencia artificial|ia)\b/.test(texto)) {
    return "ia-productividad";
  }
  if (/\b(sql|sql server|postgresql|mysql)\b/.test(texto)) {
    return "sql-server";
  }
  if (/\b(python|pandas)\b/.test(texto)) {
    return "python";
  }
  if (EXCEL_KEYWORDS.some((kw) => texto.includes(kw))) {
    return "excel";
  }
  if (/\bdashboards?\b/.test(texto) && /\breportes?\b/.test(texto)) {
    return "power-bi";
  }
  return "analisis-de-datos";
}

/**
 * Resuelve el curso relacionado para una guía y construye la URL respetando
 * el prefijo de país de la ruta actual (/mx/cursos/..., /co/cursos/..., /cursos/...).
 */
export function resolverCursoRelacionadoGuia(opts: {
  courseSlug?: string | null;
  slug?: string | null;
  title?: string | null;
  herramienta?: string | null;
  pais?: string | null;
}): CursoRelacionadoGuia {
  const country = normalizarPais(opts.pais);
  const rawSlug = (opts.courseSlug || "").trim();

  const resolvedSlug: SlugCurso =
    rawSlug && rawSlug !== "general" && VALID_COURSE_SLUGS.has(rawSlug)
      ? (rawSlug as SlugCurso)
      : inferirCursoSlug(
          normalizarTexto([opts.slug, opts.title, opts.herramienta].filter(Boolean).join(" ")),
        );

  const course = courses.find((item) => item.slug === resolvedSlug);
  const nombre = course?.title ?? resolvedSlug;
  const descripcionCorta =
    course?.shortDescription ??
    "Clases prácticas en vivo por Zoom con proyectos reales y acompañamiento del profesor.";
  const horas = course?.durationHours ?? 20;
  const href = rutaFichaCurso(country, resolvedSlug);
  const cuotasTexto = textoCuotas(country);

  return {
    slug: resolvedSlug,
    nombre,
    descripcionCorta,
    horas,
    country,
    href,
    cuotasTexto,
    buildWhatsAppText: (guideTitle: string, guideSlug: string, contexto = "guia") => {
      const refGuia = guideTitle.trim() || guideSlug.trim();
      const suffix = guideSlug.trim() ? ` [${guideSlug.trim()}]` : "";
      if (contexto === "post_descarga") {
        return `Hola, acabo de descargar la plantilla de la guía "${refGuia}" y quiero info del curso de ${nombre} (clase gratis y temario)${suffix}`;
      }
      return `Hola, vengo de la guía "${refGuia}" y quiero info del curso de ${nombre} (clase gratis y temario)${suffix}`;
    },
  };
}
