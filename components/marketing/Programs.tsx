"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock } from "lucide-react";
import CourseImage from "@/components/shared/CourseImage";
import { BOTON_SECUNDARIO, CONTENEDOR, EncabezadoSeccion } from "@/components/marketing/home/estilo";
import { COURSE_FILTER_GROUPS } from "@/lib/data/course-nav";
import {
  OPEN_COHORT_LABEL,
  nextCohortForCourse,
  type CourseSchedule,
} from "@/lib/data/course-schedules";
import { trackCourseCardClick } from "@/lib/analytics/marketing";
import { usePaisRuta, useRutaLocal } from "@/lib/paises/cliente";
import { zonaDe } from "@/lib/paises/horarios";
import { descuentoPublico, type PromocionAplicable } from "@/lib/paises/precios";

const ORDER = [
  "analisis-de-datos",
  "power-bi",
  "sql-server",
  "python",
  "excel",
  "claude",
  "access",
  "analitica-mineria",
  "mercado-financiero",
  "ia-productividad",
  "copilot",
  "power-automate",
  "machine-learning",
] as const;

const VISIBLE_COUNT = 6;

type Filtro = "todos" | (typeof COURSE_FILTER_GROUPS)[number]["id"];

export type ProgramCard = {
  slug: string;
  title: string;
  shortDescription: string;
  imageUrl: string;
  durationHours: number;
  techStack: string[];
  badgeLabel?: string;
  levelsCount: number;
};

function orderCatalog(list: ProgramCard[]): ProgramCard[] {
  const bySlug = new Map(list.map((c) => [c.slug, c]));
  const listed = ORDER.map((slug) => bySlug.get(slug)).filter((c): c is ProgramCard => Boolean(c));
  const rest = list.filter((c) => !ORDER.includes(c.slug as (typeof ORDER)[number]));
  return [...listed, ...rest];
}

function isNew(course: ProgramCard) {
  return course.badgeLabel?.toLowerCase().includes("nuevo") ?? false;
}

function courseTitle(course: ProgramCard) {
  if (course.slug === "power-bi") return "Curso Power BI";
  if (course.slug === "power-automate") return "Curso Power Automate";
  return course.title;
}

/** «Lunes, 7 de diciembre de 2026» → «lunes 7 de diciembre». */
function fechaCorta(fecha: string) {
  const sinAnio = fecha.replace(",", "").replace(/ de \d{4}$/, "");
  return sinAnio.charAt(0).toLowerCase() + sinAnio.slice(1);
}

export default function Programs({
  catalog,
  schedules,
  promotions = [],
}: {
  catalog: ProgramCard[];
  schedules: CourseSchedule[];
  promotions?: readonly PromocionAplicable[];
}) {
  const ALL = orderCatalog(catalog);
  const [expanded, setExpanded] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const pais = usePaisRuta();
  const hrefLocal = useRutaLocal();
  const timeZone = zonaDe(pais);
  if (!ALL.length) return null;

  const enCatalogo = new Set(ALL.map((c) => c.slug));
  const grupos = COURSE_FILTER_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    slugs: g.slugs.filter((slug) => enCatalogo.has(slug)),
  })).filter((g) => g.slugs.length > 0);
  const grupoActivo = grupos.find((g) => g.id === filtro);

  // Todas las tarjetas quedan en el HTML (enlaces internos); el filtro y el
  // «ver todos» solo las ocultan con CSS.
  const oculta = (slug: string, idx: number) =>
    grupoActivo ? !grupoActivo.slugs.includes(slug) : !expanded && idx >= VISIBLE_COUNT;

  const pastilla = (activa: boolean) =>
    `inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
      activa
        ? "bg-ink text-white"
        : "text-mute shadow-[inset_0_0_0_1px_rgb(10_10_10/0.12)] hover:bg-ink/[0.04] hover:text-ink"
    }`;

  return (
    <section id="programas" className="cv-auto py-20 lg:py-28">
      <div className={CONTENEDOR}>
        <EncabezadoSeccion
          etiqueta="Programas en vivo"
          titulo="Cursos"
          grande
          bajada={`${ALL.length} programas en vivo por Zoom. Herramientas, especializaciones y análisis de datos en básico-intermedio.`}
          accion={
            <Link href={hrefLocal("/cursos")} className={BOTON_SECUNDARIO}>
              Ver catálogo
            </Link>
          }
        />

        <div
          role="group"
          aria-label="Filtrar cursos por categoría"
          className="scrollbar-hide -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            aria-pressed={filtro === "todos"}
            onClick={() => setFiltro("todos")}
            className={pastilla(filtro === "todos")}
          >
            Todos
            <span className="text-xs font-medium opacity-60">{ALL.length}</span>
          </button>
          {grupos.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={filtro === g.id}
              onClick={() => setFiltro(g.id)}
              className={pastilla(filtro === g.id)}
            >
              {g.label}
              <span className="text-xs font-medium opacity-60">{g.slugs.length}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {ALL.map((course, idx) => {
            const descuento = descuentoPublico(pais, course.slug, promotions);
            const cohorte = schedules.length ? nextCohortForCourse(course.slug, schedules, timeZone) : null;
            return (
              <Link
                key={course.slug}
                href={hrefLocal(`/cursos/${course.slug}`)}
                onClick={() => trackCourseCardClick(course.slug, "home_programs")}
                className={`group flex-col rounded-[28px] bg-hc-card p-2 no-underline transition-colors duration-200 hover:bg-hc-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  oculta(course.slug, idx) ? "hidden" : "flex"
                }`}
              >
                <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] bg-wash">
                  <CourseImage
                    src={course.imageUrl}
                    alt={course.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                    {isNew(course) ? (
                      <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-canvas shadow-sm">
                        Nuevo
                      </span>
                    ) : (
                      <span />
                    )}
                    {descuento > 0 ? (
                      <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-ink shadow-sm">
                        {descuento}% de descuento
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                  <p
                    className="flex items-center gap-2 text-[13px] font-semibold text-ink"
                    data-cohort-strip=""
                    data-cohort-time={cohorte?.time ?? ""}
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${cohorte ? "bg-ok" : "bg-line-strong"}`}
                      aria-hidden
                    />
                    {cohorte ? `Inicia ${fechaCorta(cohorte.date)}` : OPEN_COHORT_LABEL}
                  </p>
                  <h3 className="mt-3 text-[22px] leading-[1.15] font-[540] tracking-[-0.02em] text-ink">
                    {courseTitle(course)}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[14.5px] leading-[1.5] text-ink/70">{course.shortDescription}</p>
                  {cohorte ? (
                    <p className="mt-3 text-[13px] text-mute">
                      {cohorte.days} · {cohorte.time}
                    </p>
                  ) : null}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-mute">
                      <Clock size={13} aria-hidden /> {course.durationHours} h · En vivo
                      {course.levelsCount > 1 ? ` · ${course.levelsCount} niveles` : ""}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink">
                      {/* Sin precio en la tarjeta: el valor se ve en la ficha, tras el formulario. */}
                      Ver temario
                      <ArrowRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {!grupoActivo && ALL.length > VISIBLE_COUNT ? (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={BOTON_SECUNDARIO}
            >
              {expanded ? "Ver menos" : `Ver todos los cursos (${ALL.length})`}
              <ChevronDown size={16} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
