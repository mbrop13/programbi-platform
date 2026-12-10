import type { Course } from "@/lib/data/courses";
import { getPais, ISO_CHILE } from "@/config/paises";
import { rutaLocal } from "@/lib/paises/rutas";

export function courseCheckoutUrl(slug: string, levelName?: string, pais?: string) {
  const params = new URLSearchParams({ curso: slug });
  if (levelName) params.set("nivel", levelName);
  if (pais && pais !== ISO_CHILE) params.set("pais", pais);
  return `/pago?${params.toString()}`;
}

export function whatsappTextoCursoIA(course: Course, pais: string): string | undefined {
  if (course.slug !== "chatgpt" && course.slug !== "gemini") return undefined;
  const nombrePais = getPais(pais).nombre;
  return `Hola, quiero info del curso ${course.title} (${rutaLocal(pais, `/cursos/${course.slug}`)}) desde ${nombrePais} [ref:${course.slug}]`;
}
