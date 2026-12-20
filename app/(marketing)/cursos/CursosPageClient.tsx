"use client";

import { useState } from "react";
import Link from "next/link";
import CourseImage from "@/components/shared/CourseImage";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import { CourseCohortFacts } from "@/components/marketing/CourseCohortStrip";
import FeaturedCourseStrip from "@/components/marketing/FeaturedCourseStrip";
import { Clock, Search } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import NotifyNextDate from "@/components/marketing/NotifyNextDate";
import { trackCourseCardClick } from "@/lib/analytics/marketing";
import { type CourseSchedule } from "@/lib/data/course-schedules";
import { usePaisRuta, useRutaLocal } from "@/lib/paises/cliente";
import { zonaDe } from "@/lib/paises/horarios";
import { getPais, muestraPrecioDirecto } from "@/config/paises";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { courseBrochurePath } from "@/lib/pricing-gate";
import { textoCuotas } from "@/config/cuotas";
import { descuentoPublico, type PromocionAplicable } from "@/lib/paises/precios";

const CATALOG_ORDER = [
  "analisis-de-datos",
  "power-bi",
  "mercado-financiero",
  "claude",
  "sql-server",
  "python",
  "excel",
  "access",
  "copilot",
  "power-automate",
  "ia-productividad",
  "analitica-mineria",
  "machine-learning",
] as const;

const NUEVOS = new Set(["access", "mercado-financiero"]);

function courseHeadingLabel(course: CourseCatalogItem, pais: string): string {
  if (course.slug === "power-bi") {
    if (pais === "pe") return "Curso de Power BI en Perú";
    if (pais === "cl") return "Curso de Power BI en Chile";
    if (pais === "ar") return "Curso de Power BI en Argentina";
    if (pais === "co") return "Curso de Power BI en Colombia";
    if (pais === "mx") return "Curso de Power BI en México";
    return "Curso de Power BI";
  }
  if (course.slug === "power-automate") {
    return "Curso Power Automate";
  }
  return course.title;
}

function courseDetailAnchor(course: CourseCatalogItem, pais: string): string {
  if (course.slug === "power-bi") {
    if (pais === "pe") return "Curso de Power BI en Perú →";
    if (pais === "cl") return "Curso de Power BI en Chile →";
    if (pais === "ar") return "Curso de Power BI en Argentina →";
    if (pais === "co") return "Curso de Power BI en Colombia →";
    if (pais === "mx") return "Curso de Power BI en México →";
    return "Ver curso de Power BI →";
  }
  return `Ver curso de ${course.title} →`;
}

function orderCatalog(list: CourseCatalogItem[]): CourseCatalogItem[] {
  const bySlug = new Map(list.map((course) => [course.slug, course]));
  const listed = CATALOG_ORDER.map((slug) => bySlug.get(slug)).filter((course): course is CourseCatalogItem => Boolean(course));
  const rest = list.filter((course) => !CATALOG_ORDER.includes(course.slug as (typeof CATALOG_ORDER)[number]));
  return [...listed, ...rest];
}

function foldSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function searchScore(course: CourseCatalogItem, query: string): number {
  const words = query.split(/\s+/).filter(Boolean);
  const title = foldSearch(course.title);
  const stack = course.techStack.map(foldSearch);
  const description = foldSearch(course.shortDescription);
  const blob = foldSearch(`${course.title} ${course.shortDescription} ${course.techStack.join(" ")} ${course.slug.replace(/-/g, " ")}`);
  if (!words.every((word) => blob.includes(word))) return 0;

  let score = 1;
  if (title === query) score += 200;
  else if (title.startsWith(query)) score += 140;
  else if (title.includes(query)) score += 90;

  const titleWords = title.split(/[^a-z0-9+]+/);
  for (const word of words) {
    if (titleWords.includes(word)) score += 40;
    else if (title.includes(word)) score += 16;
    if (stack.some((item) => item === word || item.startsWith(`${word} `) || item.startsWith(word))) score += 28;
    else if (stack.some((item) => item.includes(word))) score += 12;
    if (description.includes(word)) score += 6;
  }

  if (title.startsWith(query)) score += Math.max(0, 20 - (title.length - query.length));
  return score;
}

function rankCatalog(list: CourseCatalogItem[], rawQuery: string): CourseCatalogItem[] {
  const query = foldSearch(rawQuery.trim());
  if (!query) return orderCatalog(list);
  return list
    .map((course, index) => ({ course, index, score: searchScore(course, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.course);
}

export type CourseCatalogItem = {
  slug: string;
  title: string;
  shortDescription: string;
  imageUrl: string;
  durationHours: number;
  levelsCount?: number;
  techStack: string[];
  gallery?: { src: string; alt: string }[];
};

function hasConfirmedDate(slug: string, schedules: CourseSchedule[]): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return schedules.some((s) => {
    const matches =
      slug === "analisis-de-datos"
        ? ["sql-server", "power-bi", "python"].includes(s.course_slug)
        : s.course_slug === slug;
    return matches && new Date(`${s.start_date}T12:00:00`) >= today;
  });
}

export default function CursosPageClient({
  catalog,
  schedules,
  promotions = [],
}: {
  catalog: CourseCatalogItem[];
  schedules: CourseSchedule[];
  promotions?: readonly PromocionAplicable[];
  /**
   * Ya no se usa: los montos se calculan en el cliente con `precioVenta` y
   * `formatMoneda` recién cuando el visitante desbloqueó los precios. Se
   * mantiene en la firma para no romper a quien lo pase.
   */
  preciosLocales?: Record<string, string>;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const pais = usePaisRuta();
  const paisNombre = getPais(pais).nombre;
  const hrefLocal = useRutaLocal();
  const timeZone = zonaDe(pais);
  const { unlocked } = usePriceUnlock();
  const showPrices = unlocked || muestraPrecioDirecto(pais);
  const cuotas = textoCuotas(pais);

  const query = searchQuery.trim();

  const orderedCourses = rankCatalog(catalog, query);
  const featured = query ? undefined : orderedCourses.find((c) => c.slug === "analisis-de-datos");
  const rest = featured ? orderedCourses.filter((c) => c.slug !== featured.slug) : orderedCourses;
  const descuentoCurso = (slug: string) => descuentoPublico(pais, slug, promotions);
  const responsiveLabel = (long: string, short: string) => (
    <><span className="md:hidden">{long}</span><span className="hidden md:inline">{short}</span></>
  );

  return (
    <>
      <section className="px-4 pt-2 pb-2 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-center text-[1.7rem] font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]">
            {responsiveLabel(pais === "pe"
              ? "Cursos de datos en vivo en Perú: SQL, Python, Excel y más"
              : pais === "co"
                ? "Catálogo de cursos en vivo de datos, Excel e IA en Colombia"
                : pais === "mx"
                  ? "Cursos en vivo de análisis de datos, Excel e IA en México"
                  : pais === "ar"
                    ? "Cursos en vivo de análisis de datos, Excel e IA en Argentina"
                    : pais === "cl"
                      ? "Cursos de datos en vivo en Chile: Excel, SQL y Python"
                      : `Cursos de datos en vivo en ${paisNombre}: Excel, SQL y Python`,
              `Cursos en vivo en ${paisNombre}`)}
          </h1>
          {pais !== "cl" && (
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-mute sm:text-base">
              {pais === "pe" ? (
                <>
                  Cursos de datos e IA en vivo por Zoom, en horario de Lima y con precios en soles.
                  Clase gratis, 3 cuotas sin interés y certificado digital.
                </>
              ) : pais === "co" ? (
                <>
                  Cursos de datos e IA en vivo por Zoom, en horario de Bogotá y con precios en pesos
                  colombianos. Clase gratis, 3 cuotas sin interés y certificado digital.
                </>
              ) : (
                <>
                  {responsiveLabel(
                    `Catálogo completo de cursos de datos en vivo por Zoom para ${paisNombre}: programas de análisis de datos, SQL Server, Python, Power BI, Excel, automatización e inteligencia artificial.`,
                    "Aprende Excel, Power BI, SQL, Python e IA por Zoom."
                  )}{" "}
                  {cuotas
                    ? `Clase gratis, ${cuotas} y certificado digital.`
                    : "Clase gratis y certificado digital."}
                </>
              )}
            </p>
          )}
          {pais === "pe" ? (
            <div className="mt-3 flex justify-center">
              <Link
                href="/pe/cursos/power-bi"
                className="inline-flex min-h-[38px] items-center rounded-full border border-line-strong bg-paper px-4 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash"
              >
                Curso de Power BI en Perú
              </Link>
            </div>
          ) : null}
          <div className="relative mx-auto mt-3 max-w-2xl sm:mt-5">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <label htmlFor="course-search" className="sr-only">
              Buscar curso
            </label>
            <input
              id="course-search"
              type="search"
              placeholder="Buscar cursos"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 w-full rounded-2xl border border-line-strong bg-paper pl-12 pr-4 text-base text-ink outline-none transition-colors focus:border-ink/40"
              autoComplete="off"
            />
          </div>
          <div className="hidden" data-course-filters="" role="group" aria-label="Búsquedas frecuentes">
            {["Todos", "Power BI", "Excel", "Python", "SQL", "Claude"].map(label => {
              const value = label === "Todos" ? "" : label;
              const tool = label === "Power BI" ? "power-bi" : label === "SQL" ? "sql-server" : label.toLowerCase();
              const selected = foldSearch(query) === foldSearch(value);
              return (
                <button type="button" key={label} aria-pressed={selected}
                  onClick={() => setSearchQuery(selected ? "" : value)}>
                  {value && <span className="hidden size-5 md:block"><SymbolMark slug={tool} id={"filter-" + tool} /></span>}
                  {label}
                </button>
              );
            })}
            <span className="sr-only" aria-live="polite">{orderedCourses.length} cursos</span>
          </div>
        </div>
      </section>

      <section className="px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-10 lg:pb-16">
        <div className="mx-auto max-w-[1400px] space-y-5">
          {featured && (
            <article data-featured-course="" className="grid overflow-hidden rounded-[26px] border border-line bg-paper transition-colors hover:border-ink/20 lg:grid-cols-12">
              <div className="min-w-0 p-3 pb-0 sm:p-4 sm:pb-0 lg:col-span-7 lg:p-5 lg:pb-0">
                {featured.gallery && featured.gallery.length > 1 ? (
                  <FeaturedCourseStrip
                    title={
                      pais === "pe"
                        ? "Curso de análisis de datos en Perú"
                        : pais === "cl"
                          ? "Curso de análisis de datos en Chile"
                          : "Curso de análisis de datos"
                    }
                    images={featured.gallery}
                    href={hrefLocal(`/cursos/${featured.slug}`)}
                    onNavigate={() => trackCourseCardClick(featured.slug, "cursos_catalog")}
                  />
                ) : (
                  <Link
                    href={hrefLocal(`/cursos/${featured.slug}`)}
                    onClick={() => trackCourseCardClick(featured.slug, "cursos_catalog")}
                    className="relative block aspect-video overflow-hidden rounded-[18px] border border-line bg-wash"
                  >
                    <CourseImage
                      src={featured.imageUrl}
                      alt={featured.title}
                      fill
                      preload
                      fetchPriority="high"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                  </Link>
                )}
              </div>
              <div className="flex flex-col justify-center px-6 py-6 lg:col-span-5 lg:px-8 lg:py-6">
                {descuentoCurso(featured.slug) > 0 ? (
                  <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-wash px-2.5 py-1 text-xs font-bold text-ink">
                    <span className="tabular-nums">{descuentoCurso(featured.slug)}&nbsp;%</span> de descuento
                  </p>
                ) : null}
                <p className="text-xs font-semibold text-mute">
                  60 horas por nivel · básico-intermedio y avanzado
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  <Link
                    href={hrefLocal(`/cursos/${featured.slug}`)}
                    onClick={() => trackCourseCardClick(featured.slug, "cursos_catalog")}
                    className="text-ink no-underline hover:text-mute"
                  >
                    Curso de análisis de datos
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-mute">{featured.shortDescription}</p>
                <p className="mt-4 text-sm font-semibold text-ink">SQL · Power BI · Python</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {showPrices ? (
                    <Link
                      href={hrefLocal(`/cursos/${featured.slug}`)}
                      onClick={() => trackCourseCardClick(featured.slug, "cursos_catalog")}
                      className="inline-flex text-sm font-semibold text-ink no-underline hover:text-mute"
                    >
                      {responsiveLabel(pais === "pe"
                        ? "Ver curso de Análisis de Datos en Perú →"
                        : pais === "cl"
                          ? "Ver curso de Análisis de Datos en Chile →"
                          : "Ver curso de Análisis de Datos →", "Ver curso →")}
                    </Link>
                  ) : (
                    <>
                      <Link
                        href={courseBrochurePath(featured.slug, pais)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex text-sm font-semibold text-ink no-underline hover:text-mute"
                      >
                        {responsiveLabel("Ver temario y precios (PDF) →", "Temario y precios ↗")}
                      </Link>
                      <Link
                        href={hrefLocal(`/cursos/${featured.slug}`)}
                        onClick={() => trackCourseCardClick(featured.slug, "cursos_catalog")}
                        className="inline-flex text-sm font-medium text-mute no-underline hover:text-ink"
                      >
                        {responsiveLabel(pais === "pe"
                          ? "Ver curso de Análisis de Datos en Perú"
                          : pais === "cl"
                            ? "Ver curso de Análisis de Datos en Chile"
                            : "Ver curso de Análisis de Datos", "Ver curso →")}
                      </Link>
                    </>
                  )}
                </div>
                <div className="mt-5">
                  <CourseCohortFacts
                    slug={featured.slug}
                    schedules={schedules}
                    timeZone={timeZone}
                    pais={pais}
                    loaded
                    medium
                  />
                </div>
              </div>
            </article>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((course) => {
              return (
                <article
                  key={course.slug}
                  className="group overflow-hidden rounded-[26px] border border-line bg-paper transition-colors hover:border-ink/20"
                >
                  <Link
                    href={hrefLocal(`/cursos/${course.slug}`)}
                    onClick={() => trackCourseCardClick(course.slug, "cursos_catalog")}
                    className="block no-underline"
                  >
                    <div className="relative aspect-video bg-wash">
                      <CourseImage
                        src={course.imageUrl}
                        alt={course.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      {NUEVOS.has(course.slug) ? (
                        <span className="absolute right-2 top-2 rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-canvas shadow-sm sm:py-1 xl:right-4 xl:top-4">
                          Nuevo
                        </span>
                      ) : null}
                      {descuentoCurso(course.slug) > 0 ? (
                        <span className="absolute left-2 top-2 rounded-full bg-paper px-2.5 py-0.5 text-xs font-bold text-ink shadow-sm sm:py-1 xl:left-4 xl:top-4">
                          {descuentoCurso(course.slug)}% de descuento
                        </span>
                      ) : null}
                    </div>
                  </Link>
                  <div className="px-4 pt-4">
                    <CourseCohortFacts
                      slug={course.slug}
                      schedules={schedules}
                      timeZone={timeZone}
                      pais={pais}
                      loaded
                      compact
                    />
                  </div>
                  <div className="px-6 py-5">
                    <h2 className="text-xl font-bold tracking-tight text-ink">
                      <Link
                        href={hrefLocal(`/cursos/${course.slug}`)}
                        onClick={() => trackCourseCardClick(course.slug, "cursos_catalog")}
                        className="text-ink no-underline hover:text-mute"
                      >
                        {courseHeadingLabel(course, pais)}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-mute">{course.shortDescription}</p>
                    <p className="mt-3 inline-flex items-center gap-1 text-xs text-faint">
                      <Clock size={12} /> {course.durationHours} h · En vivo
                      {course.levelsCount && course.levelsCount > 1 ? ` · ${course.levelsCount} niveles` : ""}
                    </p>
                    {!hasConfirmedDate(course.slug, schedules) ? (
                      <NotifyNextDate
                        variant="compact"
                        courseSlug={course.slug}
                        courseTitle={course.title}
                        pais={pais}
                        ctaLocation="cursos_catalog"
                        className="mt-3"
                      />
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      <Link
                        href={hrefLocal(`/cursos/${course.slug}`)}
                        onClick={() => trackCourseCardClick(course.slug, "cursos_catalog")}
                        className="inline-flex text-sm font-semibold text-ink no-underline hover:text-mute"
                      >
                        {responsiveLabel(courseDetailAnchor(course, pais), "Ver curso →")}
                      </Link>
                      {showPrices ? null : (
                        <Link
                          href={courseBrochurePath(course.slug, pais)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex text-sm font-medium text-mute no-underline hover:text-ink"
                        >
                          {responsiveLabel("Ver temario y precios (PDF) →", "Temario y precios ↗")}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {query && orderedCourses.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-mute">No se encontraron cursos con esa búsqueda.</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas"
                >
                  Ver todos los cursos
                </button>
                <Link
                  href="/empresas"
                  className="inline-flex h-11 items-center rounded-full border border-line bg-paper px-6 text-sm font-semibold text-ink no-underline"
                >
                  Capacitación para empresas
                </Link>
                <WhatsAppCta
                  page={hrefLocal("/cursos")}
                  intent="general"
                  className="inline-flex h-11 items-center rounded-full border border-line bg-paper px-6 text-sm font-semibold text-ink no-underline"
                >
                  Contactar por WhatsApp
                </WhatsAppCta>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 rounded-[26px] border border-line bg-paper px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold tracking-tight text-ink">¿No sabes qué curso elegir?</p>
              <p className="mt-1 text-sm leading-relaxed text-mute">
                Cuéntanos tu objetivo y te recomendamos el nivel y la fecha que te sirven.
                {cuotas ? ` Clase gratis y ${cuotas}.` : " Clase gratis disponible."}
                {pais === "cl" ? (
                  <>
                    {" "}
                    Si buscas Power BI, revisa también nuestra guía de{" "}
                    <Link
                      href="/guias/clases-de-power-bi-online-en-vivo"
                      className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                    >
                      clases de Power BI online en vivo
                    </Link>
                    .
                  </>
                ) : null}
              </p>
            </div>
            <WhatsAppCta
              page={hrefLocal("/cursos")}
              intent="general"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas no-underline transition-transform active:scale-[0.98]"
            >
              Hablar por WhatsApp
            </WhatsAppCta>
          </div>
        </div>
      </section>
    </>
  );
}
