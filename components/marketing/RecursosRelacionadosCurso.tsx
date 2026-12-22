import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { enlacesDeCurso } from "@/lib/seo/enlaces";
import { rutaLocal } from "@/lib/paises/rutas";

/**
 * Enlaces canónicos complementarios por curso.
 *
 * Copia del mapa de `CourseLeadSections` (módulo cliente): este bloque se
 * renderiza en el servidor y no debe arrastrar código de cliente al HTML.
 * Mantener ambos mapas en sincronía si se agregan o cambian recursos por curso.
 */
const COURSE_RESOURCE_LINKS: Record<string, { href: string; label: string }[]> = {
  "analisis-de-datos": [
    { href: "/guias/que-es-analisis-de-datos", label: "Guía: qué es análisis de datos" },
    { href: "/guias/ciencia-de-datos-vs-analisis-de-datos", label: "Guía: ciencia de datos vs. análisis de datos" },
    { href: "/guias/sueldo-analista-de-datos-latinoamerica", label: "Guía: sueldo de analista de datos en Latinoamérica" },
    { href: "/plantillas", label: "Plantillas y datasets gratis" },
    { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
    { href: "/empresas/diagnostico", label: "Diagnóstico de madurez de datos para empresas" },
    { href: "/casos", label: "Testimonios de alumnos" },
  ],
  "power-bi": [
    { href: "/plantillas/dashboard-ventas-power-bi", label: "Plantilla dashboard de ventas Power BI gratis" },
    { href: "/plantillas", label: "Plantillas Power BI y medidas DAX gratis" },
    { href: "/guias/mejores-cursos-power-bi-chile-2026", label: "Mejores cursos de Power BI en Chile (2026)" },
    { href: "/guias/dashboard-de-ventas-en-power-bi-paso-a-paso", label: "Guía: dashboard de ventas en Power BI" },
    { href: "/guias/power-bi-mineria-dashboard-oee", label: "Guía: dashboard OEE de minería en Power BI" },
    { href: "/versus/alternativa-a-platzi-en-vivo", label: "Alternativa a Platzi en vivo" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
    { href: "/guias/power-bi-vs-excel", label: "Guía: Power BI vs. Excel" },
  ],
  "power-automate": [
    { href: "/guias/curso-power-automate-chile", label: "Guía: automatización con Power Automate" },
    { href: "/empresas", label: "Capacitación para empresas" },
  ],
  "sql-server": [
    { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
    { href: "/versus/sql-server-vs-postgresql", label: "Comparativa: SQL Server vs. PostgreSQL" },
    { href: "/guias/ia-para-sql", label: "Guía: IA para SQL Server" },
    { href: "/plantillas", label: "Biblioteca de plantillas y datasets" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
  ],
  excel: [
    { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
    { href: "/plantillas", label: "Biblioteca de plantillas y datasets" },
    { href: "/guias/reajuste-arriendo-ipc-excel", label: "Guía: reajuste de arriendo por IPC en Excel" },
    { href: "/guias/dolar-observado-en-excel-automatico", label: "Guía: dólar observado en Excel automático" },
    { href: "/guias/uf-utm-ipc-en-excel-automatico", label: "Guía: UF, UTM e IPC en Excel automático" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
  ],
  python: [
    { href: "/guias/python-para-analisis-de-datos", label: "Guía: Python para análisis de datos" },
    { href: "/guias/automatizar-excel-con-python", label: "Guía: automatizar Excel con Python" },
    { href: "/guias/ia-para-python-analisis-de-datos", label: "Guía: IA para Python y análisis de datos" },
    { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
    { href: "/plantillas", label: "Biblioteca de plantillas y datasets" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
  ],
  claude: [
    { href: "/guias/automatizar-tareas-con-ia", label: "Guía: automatizar tareas con IA" },
    { href: "/guias/chatgpt-para-analisis-de-datos", label: "Guía: ChatGPT para análisis de datos" },
    { href: "/guias/chatgpt-vs-gemini-vs-copilot", label: "Comparativa: ChatGPT vs. Gemini vs. Copilot" },
    { href: "/guias/gemini-en-google-sheets", label: "Guía: Gemini en Google Sheets" },
    { href: "/guias/ia-para-analizar-pdf", label: "Guía: IA para analizar PDF" },
    { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
    { href: "/plantillas", label: "Biblioteca de plantillas y datasets" },
    { href: "/profesores", label: "Equipo docente de ProgramBI" },
  ],
};

/** Tipo de recurso según su ruta. El kicker de la tarjeta lo muestra. */
function tipoDeRecurso(href: string): string {
  const path = href.replace(/^\/[a-z]{2}(?=\/)/, "");
  if (path.startsWith("/datos")) return "Datos";
  if (path.startsWith("/guias")) return "Guía";
  if (path.startsWith("/casos")) return "Testimonios";
  if (path.startsWith("/versus")) return "Comparativa";
  if (path.startsWith("/test-nivel")) return "Test de nivel";
  if (path.startsWith("/precios")) return "Precios";
  if (path.startsWith("/empresas")) return "Empresas";
  if (path.startsWith("/plantillas")) return "Plantilla";
  if (path.startsWith("/profesores")) return "Equipo";
  if (path.startsWith("/cursos")) return "Curso";
  return "Especialización";
}

/** El kicker ya anuncia el tipo: se evita repetirlo al inicio del título. */
function tituloVisible(label: string): string {
  const limpio = label.replace(/^(Guía|Comparativa):\s*/i, "");
  if (limpio === label) return limpio;
  // Al quitar el prefijo la frase queda en minúscula: se recompone la inicial.
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

/**
 * Sección de cierre «Recursos relacionados» de la ficha de curso.
 *
 * Es un componente de servidor a propósito: los enlaces internos (landings,
 * guías, comparativas, testimonios y catálogo) tienen que viajar en el HTML
 * inicial para conservar el valor SEO que antes aportaba la lista de enlaces
 * del hero. Deduplica por `href` y no pinta nada si no queda ningún destino.
 */
export default function RecursosRelacionadosCurso({ slug, pais }: { slug: string; pais: string }) {
  const extraCurso = COURSE_RESOURCE_LINKS[slug] ?? [];
  const extraPorPais: { href: string; label: string }[] =
    pais === "cl"
      ? [
          { href: "/datos/carreras", label: "Ranking de carreras en Chile 2026" },
          { href: "/datos/carreras/mejor-pagadas", label: "Carreras mejor pagadas en Chile" },
        ]
      : pais === "pe"
        ? slug === "analisis-de-datos"
          ? [
              { href: "/pe/datos/carreras", label: "Carreras mejor pagadas en Perú" },
              { href: "/pe/datos", label: "Datos de Perú: sueldos por carrera y Excel" },
              { href: "/pe/guias/cuanto-gana-un-analista-de-datos-peru", label: "Guía: cuánto gana un analista de datos en Perú" },
            ]
          : slug === "power-bi"
            ? [
                { href: "/pe/datos/carreras", label: "Carreras mejor pagadas en Perú" },
                { href: "/pe/datos", label: "Datos de Perú: sueldos por carrera y Excel" },
                { href: "/pe/guias/certificacion-pl-300-peru", label: "Guía: certificación PL-300 en Perú" },
                { href: "/pe/guias/mejores-cursos-power-bi-peru-2026", label: "Mejores cursos de Power BI en Perú (2026)" },
                { href: "/pe/guias/cuanto-gana-un-analista-de-datos-peru", label: "Guía: cuánto gana un analista de datos en Perú" },
              ]
            : []
        : pais === "co"
          ? slug === "analisis-de-datos"
            ? [
                { href: "/co/cursos/power-bi-bogota", label: "Curso de Power BI en Bogotá" },
                { href: "/co/cursos/power-bi-medellin", label: "Curso de Power BI en Medellín" },
                { href: "/co/datos/carreras", label: "Carreras de datos en Colombia" },
                {
                  href: "/co/datos/carreras/cuanto-gana-un-analista-de-datos",
                  label: "Cuánto gana un analista de datos en Colombia",
                },
              ]
            : slug === "power-bi"
              ? [
                  { href: "/co/cursos/power-bi-bogota", label: "Curso de Power BI en Bogotá" },
                  { href: "/co/cursos/power-bi-medellin", label: "Curso de Power BI en Medellín" },
                  { href: "/co/guias/certificacion-pl-300-colombia", label: "Guía: certificación PL-300 en Colombia" },
                  { href: "/co/guias/diferencia-sena-vs-curso-en-vivo-power-bi", label: "Guía: SENA vs. curso en vivo de Power BI" },
                  { href: "/co/guias/diplomado-power-bi-colombia", label: "Guía: diplomado de Power BI en Colombia" },
                  { href: "/co/datos/carreras", label: "Carreras de datos en Colombia" },
                  {
                    href: "/co/datos/carreras/cuanto-gana-un-analista-de-datos",
                    label: "Cuánto gana un analista de datos en Colombia",
                  },
                ]
              : slug === "excel"
                ? [{ href: "/co/guias/horas-extras-recargos-excel", label: "Guía: horas extras y recargos en Excel (Colombia)" }]
                : slug === "sql-server"
                  ? [{ href: "/co/guias/curso-sql-server-colombia", label: "Guía: curso de SQL Server en Colombia" }]
                  : []
          : pais === "mx"
            ? slug === "analisis-de-datos" || slug === "power-bi"
              ? [
                  { href: "/mx/datos/carreras", label: "Carreras y sueldos en México" },
                  { href: "/mx/datos/carreras-mejor-pagadas", label: "Carreras mejor pagadas en México" },
                ]
              : slug === "excel"
                ? [
                    { href: "/mx/guias/calcular-nomina-excel-mexico", label: "Guía: calcular nómina en Excel (México)" },
                    { href: "/mx/guias/vacaciones-prima-vacacional-excel", label: "Guía: vacaciones y prima vacacional en Excel" },
                  ]
                : slug === "sql-server"
                  ? [{ href: "/mx/guias/curso-sql-server-mexico", label: "Guía: curso de SQL Server en México" }]
                  : slug === "python"
                    ? [{ href: "/mx/guias/curso-machine-learning-mexico", label: "Guía: curso de Machine Learning en México" }]
                    : []
            : pais === "py"
              ? slug === "sql-server"
                ? [{ href: "/py/guias/curso-sql-server-paraguay", label: "Guía: curso de SQL Server en Paraguay" }]
                : slug === "python"
                  ? [{ href: "/py/guias/curso-machine-learning-paraguay", label: "Guía: curso de Machine Learning en Paraguay" }]
                  : []
              : pais === "ar"
                ? slug === "analisis-de-datos" || slug === "power-bi"
                  ? [
                      { href: "/ar/datos/carreras", label: "Carreras y sueldos de datos en Argentina" },
                      { href: "/ar/guias/curso-analisis-de-datos-argentina", label: "Guía: análisis de datos en Argentina" },
                      { href: "/ar/versus/programbi-vs-coderhouse-power-bi", label: "Comparativa: ProgramBI vs. Coderhouse (Argentina)" },
                    ]
                  : slug === "excel"
                    ? [
                        { href: "/ar/guias/curso-excel-argentina", label: "Guía: curso de Excel en Argentina" },
                        { href: "/ar/guias/calcular-aguinaldo-excel", label: "Guía: calcular el aguinaldo en Excel" },
                        { href: "/ar/datos/inflacion", label: "Datos de inflación en Argentina (IPC INDEC)" },
                      ]
                    : []
                : [];

  // Landings propias del curso primero; guías, comparativas, testimonios y el catálogo cierran la lista.
  const candidatos = [
    ...enlacesDeCurso(slug),
    ...extraPorPais,
    ...extraCurso,
    { href: rutaLocal(pais, "/cursos"), label: "Todos los cursos" },
  ];

  const excluirSueldosChile =
    pais === "pe" || pais === "mx" || pais === "ar" || pais === "co";

  const vistos = new Set<string>();
  const enlaces: { href: string; label: string }[] = [];
  for (const enlace of candidatos) {
    if (excluirSueldosChile && enlace.href === "/sueldos-analista-datos-chile") continue;
    if (vistos.has(enlace.href)) continue;
    vistos.add(enlace.href);
    enlaces.push(enlace);
  }
  if (enlaces.length === 0) return null;

  return (
    <section
      aria-labelledby="recursos-relacionados"
      className="border-t border-line bg-canvas px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1400px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-mute">Sigue aprendiendo</p>
        <h2
          id="recursos-relacionados"
          className="mt-3 max-w-[30ch] text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          Recursos relacionados
        </h2>

        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 no-underline transition-colors hover:border-ink/25"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-faint">
                  {tipoDeRecurso(enlace.href)}
                </span>
                <span className="mt-2 flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold leading-snug text-ink">
                    {tituloVisible(enlace.label)}
                  </span>
                  <ArrowRight
                    size={15}
                    aria-hidden
                    className="mt-0.5 shrink-0 text-mute transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
