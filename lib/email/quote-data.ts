/**
 * Quote-email data: resolve courses from the lead form, platform prices
 * (catalog + overrides + promos), schedules, and related-course order.
 */

import { courses, getCourseBySlug, type Course } from "@/lib/data/courses";
import { convertSchedule, staticSchedules, OPEN_COHORT_LABEL } from "@/lib/data/course-schedules";
import {
  isTieredCourse,
  offerTeaches,
  OPEN_LEVEL_NAME,
  PARTICULAR_COURSE_HOURS,
} from "@/lib/data/course-views";
import { getCourseSyllabus } from "@/lib/data/syllabuses";
import { mentors } from "@/lib/data/mentors";
import { esIsoPais, getPais, ISO_CHILE, normalizarPais, ofreceCuotas } from "@/config/paises";
import { precioDescontadoClp } from "@/lib/pago/precio-clp";
import { montoConCodigo } from "@/lib/paises/detalle-curso";
import { conHoraPais, zonaDe } from "@/lib/paises/horarios";
import { calcularMontoCuota, notaCobroClp, porcentajeDescuento, precioCurso, precioLista } from "@/lib/paises/precios";
import { resolverCobro } from "@/lib/paises/cobro";
import { paisDesdeRuta, rutaLocal } from "@/lib/paises/rutas";
import { SITE_URL } from "@/lib/seo";
import { EMAIL_MENTOR_JPG } from "./atelier-layout";
import type { EmailCourseItem, EmailInstructor, EmailPackInfo } from "./quote-template";

export type PriceOverrideRow = {
  item_type?: string;
  item_id?: string;
  level_name?: string;
  price?: number;
};

export type PromotionRow = {
  target_type?: string;
  target_id?: string;
  promo_price?: number | null;
  discount_percentage?: number | null;
  is_active?: boolean;
  valid_until?: string | null;
};

export type ScheduleRow = {
  course_slug: string;
  level_name: string;
  start_date: string;
  schedule_days: string;
  schedule_time: string;
  is_active?: boolean;
};

/** Related courses shown under the quoted one. Order = visual priority. */
export const RELATED_BY_SLUG: Record<string, string[]> = {
  "analisis-de-datos": ["power-bi", "python", "copilot"],
  "power-bi": ["analisis-de-datos", "python", "copilot"],
  python: ["analisis-de-datos", "power-bi", "copilot"],
  "sql-server": ["analisis-de-datos", "power-bi", "python"],
  copilot: ["ia-productividad", "power-automate", "analisis-de-datos"],
  "ia-productividad": ["copilot", "power-automate", "python"],
  "power-automate": ["copilot", "ia-productividad", "power-bi"],
  excel: ["power-bi", "analisis-de-datos", "copilot"],
  access: ["excel", "sql-server", "power-bi"],
  "machine-learning": ["python", "analisis-de-datos", "ia-productividad"],
  "analitica-mineria": ["power-bi", "python", "analisis-de-datos"],
  "mercado-financiero": ["python", "sql-server", "power-bi"],
};

const PACK_MODULES = [
  { slug: "sql-server", label: "SQL Server" },
  { slug: "power-bi", label: "Power BI" },
  { slug: "python", label: "Python" },
] as const;

const DEFAULT_RELATED = ["power-bi", "python", "copilot"];

const ALIAS_RULES: Array<{ test: (s: string) => boolean; slug: string }> = [
  {
    test: (s) => /an[aá]lisis[\s-]*de[\s-]*datos/.test(s) || s.includes("analisis-de-datos"),
    slug: "analisis-de-datos",
  },
  {
    test: (s) => s.includes("mercado-financiero") || s.includes("mercado financiero"),
    slug: "mercado-financiero",
  },
  { test: (s) => s.includes("copilot"), slug: "copilot" },
  {
    test: (s) => s.includes("machine-learning") || s.includes("machine learning") || s === "ml",
    slug: "machine-learning",
  },
  {
    test: (s) =>
      s.includes("power-automate") ||
      s.includes("power automate") ||
      (s.includes("automate") && !s.includes("copilot")),
    slug: "power-automate",
  },
  {
    test: (s) =>
      s.includes("ia-productividad") ||
      s.includes("ia en productividad") ||
      s.includes("inteligencia artificial"),
    slug: "ia-productividad",
  },
  {
    test: (s) => s.includes("power-bi") || s.includes("power bi") || s.includes("powerbi"),
    slug: "power-bi",
  },
  { test: (s) => s.includes("python"), slug: "python" },
  { test: (s) => s.includes("sql"), slug: "sql-server" },
  { test: (s) => s.includes("access"), slug: "access" },
  { test: (s) => s.includes("excel"), slug: "excel" },
  {
    test: (s) => s.includes("miner") || s.includes("analitica-mineria") || s === "minería" || s === "mineria",
    slug: "analitica-mineria",
  },
  {
    test: (s) => s.includes("finan") || s.includes("analitica-financiera"),
    slug: "mercado-financiero",
  },
];

export function formatCLP(price: number): string {
  if (!price || price <= 0) return "Consultar";
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(price);
}

export function resolveCourseSlug(raw: string): string | null {
  const s = raw.toLowerCase().trim();
  if (!s) return null;

  const bySlug = getCourseBySlug(s);
  if (bySlug) return bySlug.slug;

  const byTitle = courses.find((c) => c.title.toLowerCase() === s);
  if (byTitle) return byTitle.slug;

  for (const rule of ALIAS_RULES) {
    if (rule.test(s)) return rule.slug;
  }
  return null;
}

function resolveLevelName(raw: string, course: Course): string {
  const s = raw.toLowerCase();
  const levels = course.levels || [];
  const find = (needle: string) =>
    levels.find((l) => l.name.toLowerCase().includes(needle));

  if (s.includes("avanzado")) {
    const hit = find("avanzado");
    if (hit) return hit.name;
  }
  if (s.includes("intermedio")) {
    const hit = find("intermedio");
    if (hit) return hit.name;
  }
  if (s.includes("básico") || s.includes("basico")) {
    const hit = find("básico") || find("basico");
    if (hit) return hit.name;
  }
  if (s.includes("especializaci")) {
    const hit = find("especializaci") || find("básico") || find("basico");
    if (hit) return hit.name;
  }
  return levels[0]?.name || "Básico";
}

function findLevel(course: Course, levelName: string) {
  const levels = course.levels || [];
  const needle = levelName.toLowerCase();
  return (
    levels.find((l) => l.name === levelName) ||
    levels.find(
      (l) => l.name.toLowerCase().includes(needle) || needle.includes(l.name.toLowerCase())
    ) ||
    levels[0]
  );
}

export function calculateQuotePrice(
  slug: string,
  levelName: string,
  priceOverrides: PriceOverrideRow[],
  promotions: PromotionRow[]
): { finalPrice: number; originalPrice: number; hasDiscount: boolean; discountPercent: number } {
  const course = getCourseBySlug(slug);
  if (!course) {
    return { finalPrice: 0, originalPrice: 0, hasDiscount: false, discountPercent: 0 };
  }

  const level = findLevel(course, levelName);
  const basePrice = level?.price || 0;
  const catalogOriginalCandidate = level?.originalPrice || course.originalPrice || 0;
  const catalogOriginal =
    catalogOriginalCandidate > basePrice ? catalogOriginalCandidate : basePrice;

  const priced = precioDescontadoClp(
    slug,
    basePrice,
    level?.name || levelName,
    priceOverrides,
    promotions
  );
  const originalPrice = Math.max(
    priced.originalPrice,
    catalogOriginal > priced.finalPrice ? catalogOriginal : priced.finalPrice
  );
  const hasDiscount = originalPrice > priced.finalPrice && priced.finalPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - priced.finalPrice) / originalPrice) * 100)
    : 0;

  return { finalPrice: priced.finalPrice, originalPrice, hasDiscount, discountPercent };
}

/** País de la cotización: el que manda el formulario, o la carpeta de la página (/pe/...). */
export function paisDeCotizacion(pais?: string | null, landingPath?: string | null): string {
  const directo = (pais || "").trim().toLowerCase();
  if (esIsoPais(directo)) return directo;
  return paisDesdeRuta(landingPath || "") ?? ISO_CHILE;
}

const QUOTE_TIME_ZONE = "America/Santiago";

/** Calendar day as YYYY-MM-DD. The stored start date is a cohort day, not a UTC instant. */
export function scheduleDateKey(raw: string): string | null {
  const match = (raw || "").trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function todayKey(timeZone = QUOTE_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** True when the cohort has not started yet in Chile, including a start dated today. */
export function isUpcomingScheduleDate(raw: string, today = todayKey()): boolean {
  const key = scheduleDateKey(raw);
  return Boolean(key && key >= today);
}

function formatEmailDate(dateStr: string): string {
  const key = scheduleDateKey(dateStr);
  if (!key) return dateStr;
  const date = new Date(key + "T12:00:00");
  if (Number.isNaN(date.getTime())) return dateStr;
  const months = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  return `${date.getDate()} de ${months[date.getMonth()]}`;
}

function formatEmailDays(daysStr: string): string {
  let res = (daysStr || "").toLowerCase();
  res = res.replace("lunes y miércoles", "Lun y Mié");
  res = res.replace("lunes y miercoles", "Lun y Mié");
  res = res.replace("martes y jueves", "Mar y Jue");
  res = res.replace("sábado", "Sáb");
  res = res.replace("sabado", "Sáb");
  if (!res) return "";
  return res.charAt(0).toUpperCase() + res.slice(1);
}

/**
 * Levels whose published dates may appear on a quote.
 * The open course (Básico, Intermedio, or Básico-Intermedio) uses those two
 * cohorts. Avanzado never borrows a date from the other level, and a missing
 * date stays "consulta fecha" instead of showing a cohort that already started.
 * null means any level of that slug (courses sold as a single cohort).
 */
function quotedScheduleLevels(course: Course, levelName: string): string[] | null {
  const raw = levelName.toLowerCase();
  const advancedOnly =
    raw.includes("avanzado") && !raw.includes("básico") && !raw.includes("basico") && !raw.includes("intermedio");

  if (course.slug === "analisis-de-datos") {
    return advancedOnly ? ["Avanzado"] : ["Básico", "Intermedio"];
  }
  if (isTieredCourse(course)) {
    return advancedOnly ? ["Avanzado"] : ["Básico", "Intermedio"];
  }
  return null;
}

function pickSchedules(
  list: ScheduleRow[],
  slug: string,
  levels: string[] | null,
  today = todayKey()
): ScheduleRow[] {
  return list
    .filter((s) => {
      if (s.course_slug !== slug || s.is_active === false) return false;
      if (!isUpcomingScheduleDate(s.start_date, today)) return false;
      if (levels && !levels.includes(s.level_name)) return false;
      return true;
    })
    .sort((a, b) => (scheduleDateKey(a.start_date) || "").localeCompare(scheduleDateKey(b.start_date) || ""));
}

/**
 * Hora del país con su etiqueta explícita ("19:30 a 21:30 · Hora de Perú").
 * Pasa por `conHoraPais` y normaliza la etiqueta: deja una sola, siempre con
 * mayúscula y sin duplicar cuando el helper ya la agregó.
 */
function horaConPais(pais: string, horario: string): string {
  if (!horario) return "";
  const sinEtiqueta = horario.replace(/\s*·\s*hora\s+de[^·]*$/i, "").trim();
  if (!sinEtiqueta) return horario;
  const conEtiqueta = conHoraPais(pais, sinEtiqueta)
    .replace(/\s*·\s*hora\s+de[^·]*$/i, "")
    .trim();
  if (!conEtiqueta) return horario;
  const nombre = getPais(normalizarPais(pais)).nombre;
  return `${conEtiqueta} · Hora de ${nombre}`;
}

function formatScheduleLine(sched: ScheduleRow, withTime: boolean, withLevel: boolean, pais: string): string {
  const conv = convertSchedule(sched.start_date, sched.schedule_time, sched.schedule_days, zonaDe(pais));
  const dateFormatted = formatEmailDate(conv.date || sched.start_date);
  const daysFormatted = formatEmailDays(conv.days || sched.schedule_days);
  const level = withLevel ? sched.level_name : "";
  const timeFormatted = withTime ? horaConPais(pais, conv.time) : "";
  return [dateFormatted, level, daysFormatted, timeFormatted].filter(Boolean).join(" · ");
}

function rowsForSlug(
  schedulesList: ScheduleRow[],
  slug: string,
  levels: string[] | null
): ScheduleRow[] {
  const live = pickSchedules(schedulesList, slug, levels);
  if (live.length > 0) return live;
  return pickSchedules(staticSchedules as ScheduleRow[], slug, levels);
}

function getAnalisisSchedule(
  schedulesList: ScheduleRow[],
  levels: string[],
  pais: string
): { summary: string; lines: string[] } {
  const lines: string[] = [];
  let earliest: { key: string; label: string } | null = null;

  for (const mod of PACK_MODULES) {
    const row = rowsForSlug(schedulesList, mod.slug, levels)[0];
    if (!row) {
      lines.push(`${mod.label} · ${OPEN_COHORT_LABEL}`);
      continue;
    }
    lines.push(`${mod.label} · ${formatScheduleLine(row, true, false, pais)}`);
    const key = scheduleDateKey(row.start_date) || "";
    const label = formatEmailDate(row.start_date);
    if (!earliest || key < earliest.key) earliest = { key, label };
  }

  return {
    summary: earliest ? `Próximo inicio: ${earliest.label}` : OPEN_COHORT_LABEL,
    lines,
  };
}

export function getCourseScheduleString(
  slug: string,
  levelName: string,
  schedulesList: ScheduleRow[],
  withTime = true,
  pais: string = ISO_CHILE
): string {
  const course = getCourseBySlug(slug);
  const levels = course ? quotedScheduleLevels(course, levelName) : [levelName];
  if (slug === "analisis-de-datos") {
    return getAnalisisSchedule(schedulesList, levels ?? ["Básico", "Intermedio"], pais).summary;
  }

  const rows = rowsForSlug(schedulesList, slug, levels);
  if (rows.length === 0) return OPEN_COHORT_LABEL;
  const showLevel = (levels?.length ?? 0) > 1;
  if (rows.length === 1) return formatScheduleLine(rows[0], withTime, showLevel, pais);
  return rows
    .slice(0, 3)
    .map((sched, idx) => `Opción ${idx + 1}: ${formatScheduleLine(sched, withTime, showLevel, pais)}`)
    .join("  |  ");
}

function packIncludes(): string[] {
  return ["SQL Server · 20 h", "Power BI · 20 h", "Python · 20 h"];
}

const SHORT_NAME: Record<string, string> = {
  "analisis-de-datos": "Análisis de Datos",
  copilot: "Copilot",
  "power-bi": "Power BI",
  python: "Python",
  "sql-server": "SQL Server",
  excel: "Excel",
  access: "Microsoft Access",
  "power-automate": "Power Automate",
  "ia-productividad": "IA en Productividad",
  "machine-learning": "Machine Learning",
  "analitica-mineria": "Analítica Minera",
  "mercado-financiero": "Curso para el mercado financiero con Python Power BI y SQL",
};

const LEVEL_IN_TITLE = new Set(["power-bi", "python", "sql-server", "excel"]);

/** En la ficha pública, Básico e Intermedio se venden juntos como Básico-Intermedio. */
function visibleLevel(course: Course, levelName: string): string {
  if (!isTieredCourse(course)) return levelName;
  const raw = levelName.toLowerCase();
  const advancedOnly =
    raw.includes("avanzado") && !raw.includes("básico") && !raw.includes("basico") && !raw.includes("intermedio");
  return advancedOnly ? "Avanzado" : OPEN_LEVEL_NAME;
}

function displayTitle(course: Course, levelName: string): string {
  if (course.slug === "copilot") return "Copilot y Copilot Studio";
  const base = SHORT_NAME[course.slug] || course.title;
  const visible = visibleLevel(course, levelName);
  const isGenericLevel = /básico|basico|intermedio|avanzado/i.test(visible);
  if (LEVEL_IN_TITLE.has(course.slug) && isGenericLevel) {
    return `${base} ${visible}`;
  }
  return base;
}

function displayLevel(course: Course, levelName: string): string {
  if (course.slug === "analisis-de-datos") return "Especialización";
  if (course.slug === "copilot") return "Nuevo";
  return visibleLevel(course, levelName);
}

function quoteHours(course: Course, levelName: string): number {
  if (isTieredCourse(course)) return PARTICULAR_COURSE_HOURS;
  const level = findLevel(course, levelName);
  return level?.durationHours || course.durationHours || 20;
}

function presentedPrice(
  slug: string,
  levelName: string,
  priceOverrides: PriceOverrideRow[],
  promotions: PromotionRow[],
  pais: string
) {
  const iso = normalizarPais(pais);
  const paisObj = getPais(iso);
  const clp = calculateQuotePrice(slug, levelName, priceOverrides, promotions);
  const local = precioCurso(iso, slug, promotions);
  if (local == null) {
    const savings = Math.max(0, clp.originalPrice - clp.finalPrice);
    const hasDiscount = !paisObj.sinDescuento && clp.hasDiscount;
    return {
      originalPrice: `${formatCLP(clp.originalPrice)} CLP`,
      finalPrice: `${formatCLP(clp.finalPrice)} CLP`,
      originalPriceValue: clp.originalPrice,
      finalPriceValue: clp.finalPrice,
      hasDiscount,
      discountPercent: hasDiscount ? clp.discountPercent : 0,
      savings: hasDiscount && savings > 0 ? `${formatCLP(savings)} CLP` : "",
      priceNote: "",
    };
  }

  const lista = paisObj.sinDescuento ? null : precioLista(iso, slug, promotions);
  const original = lista ?? local;
  const hasDiscount = !paisObj.sinDescuento && original > local;
  const priceNote =
    resolverCobro(iso).modo === "local" || clp.finalPrice <= 0 ? "" : notaCobroClp(clp.finalPrice);
  const decimales = paisObj.decimales;
  const ahorro = Math.round((original - local) * 10 ** decimales) / 10 ** decimales;
  return {
    originalPrice: montoConCodigo(iso, original),
    finalPrice: montoConCodigo(iso, local),
    originalPriceValue: original,
    finalPriceValue: local,
    hasDiscount,
    discountPercent: hasDiscount ? porcentajeDescuento(original, local) : 0,
    savings: hasDiscount ? montoConCodigo(iso, ahorro) : "",
    priceNote,
  };
}

function coursePublicUrl(pais: string, slug: string): string {
  return `${SITE_URL}${rutaLocal(pais, `/cursos/${slug}`)}`;
}

function checkoutPublicUrl(pais: string, slug: string): string {
  const params = new URLSearchParams({ curso: slug });
  const iso = normalizarPais(pais);
  if (iso !== ISO_CHILE) params.set("pais", iso);
  return `${SITE_URL}/pago?${params.toString()}`;
}

/**
 * Brochure público del curso: la ruta lleva el prefijo del país y el `?pais=`
 * para que el PDF salga en la moneda y la hora local correctas.
 * `rutaLocal` todavía no reconoce la subruta de brochure, así que si no
 * localizó el path se antepone el país a mano.
 */
function brochurePublicUrl(pais: string, slug: string): string {
  const iso = normalizarPais(pais);
  const path = `/cursos/${slug}/brochure`;
  const local = rutaLocal(iso, path);
  const finalPath = local === path && iso !== ISO_CHILE ? `/${iso}${path}` : local;
  return `${SITE_URL}${finalPath}?pais=${iso}`;
}

/** Los tres docentes del equipo, con URLs absolutas email-safe. */
const EMAIL_INSTRUCTORS: EmailInstructor[] = [...mentors]
  .sort((a, b) => a.sortOrder - b.sortOrder)
  .slice(0, 3)
  .map((mentor) => ({
    name: mentor.name,
    role: mentor.role,
    title: mentor.title,
    imageUrl: EMAIL_MENTOR_JPG[mentor.name] || (mentor.imageUrl ? `${SITE_URL}${mentor.imageUrl}` : ""),
    credentials: mentor.credentials.slice(0, 2),
  }));

/**
 * Puntos clave del temario para la tarjeta del correo: lo que enseña el curso
 * y, si no alcanza para cuatro, los títulos de los módulos del temario.
 */
function courseHighlights(course: Course): string[] {
  const aprendidos = offerTeaches(course, "publico")
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item, index, all) => all.indexOf(item) === index);

  const puntos = aprendidos.slice(0, 5);
  if (puntos.length >= 4) return puntos;

  const modulos = getCourseSyllabus(course).levels
    .flatMap((level) => level.modules.map((modulo) => modulo.title.trim()))
    .filter(Boolean);

  for (const modulo of modulos) {
    if (puntos.length >= 4) break;
    if (!puntos.includes(modulo)) puntos.push(modulo);
  }
  return puntos.slice(0, 5);
}

function toEmailItem(
  course: Course,
  levelName: string,
  priceOverrides: PriceOverrideRow[],
  promotions: PromotionRow[],
  schedules: ScheduleRow[],
  pais: string
): EmailCourseItem {
  const iso = normalizarPais(pais);
  const paisObj = getPais(iso);
  const level = findLevel(course, levelName);
  const resolvedLevel = level?.name || levelName;
  const hours = quoteHours(course, resolvedLevel);
  const pricing = presentedPrice(course.slug, resolvedLevel, priceOverrides, promotions, iso);
  const scheduleLevels = quotedScheduleLevels(course, resolvedLevel);
  const packSchedule =
    course.slug === "analisis-de-datos"
      ? getAnalisisSchedule(schedules, scheduleLevels ?? ["Básico", "Intermedio"], iso)
      : null;

  const firstSched = packSchedule
    ? null
    : rowsForSlug(schedules, course.slug, scheduleLevels)[0] ?? null;
  const convFirst = firstSched
    ? convertSchedule(firstSched.start_date, firstSched.schedule_time, firstSched.schedule_days, zonaDe(iso))
    : null;

  const hasInstallments = ofreceCuotas(iso) && pricing.finalPriceValue > 0;
  const cuotaMonto = hasInstallments ? calcularMontoCuota(iso, pricing.finalPriceValue, 3) : 0;
  const installmentsText = hasInstallments
    ? `3 cuotas sin interés de ${montoConCodigo(iso, cuotaMonto)}`
    : "";

  const timeShortClean = convFirst?.time
    ? convFirst.time.replace(/\s*·\s*hora\s+de[^·]*$/i, "").trim()
    : "";

  return {
    slug: course.slug,
    title: displayTitle(course, resolvedLevel),
    heroLabel: SHORT_NAME[course.slug] || course.title,
    tagline: course.shortDescription,
    levelName: displayLevel(course, resolvedLevel),
    durationHours: hours,
    startDate: packSchedule
      ? packSchedule.summary
      : getCourseScheduleString(course.slug, resolvedLevel, schedules, hours <= 48, iso),
    startDateLines: packSchedule && packSchedule.lines.length > 0 ? packSchedule.lines : undefined,
    originalPrice: pricing.originalPrice,
    finalPrice: pricing.finalPrice,
    originalPriceValue: pricing.originalPriceValue,
    finalPriceValue: pricing.finalPriceValue,
    hasDiscount: pricing.hasDiscount,
    discountPercent: pricing.discountPercent,
    savings: pricing.savings,
    priceNote: pricing.priceNote,
    color: course.accentColor || "#171716",
    checkoutUrl: checkoutPublicUrl(iso, course.slug),
    courseUrl: coursePublicUrl(iso, course.slug),
    brochureUrl: brochurePublicUrl(iso, course.slug),
    highlights: courseHighlights(course),
    instructors: EMAIL_INSTRUCTORS,
    includes: course.slug === "analisis-de-datos" ? packIncludes() : undefined,
    pais: iso,
    countryName: paisObj.nombre,
    currencyCode: paisObj.moneda,
    hasInstallments,
    installmentsText,
    scheduleDateShort: convFirst ? formatEmailDate(convFirst.date || firstSched!.start_date) : packSchedule?.summary,
    scheduleDaysShort: convFirst ? formatEmailDays(convFirst.days || firstSched!.schedule_days) : "Clases en vivo",
    scheduleTimeShort: timeShortClean || "Por confirmar",
    scheduleZoneLabel: `Hora de ${paisObj.nombre}`,
  };
}

export function buildQuoteModel(
  rawCourses: string[],
  schedules: ScheduleRow[],
  promotions: PromotionRow[],
  priceOverrides: PriceOverrideRow[],
  pais: string = ISO_CHILE
): {
  selected: EmailCourseItem[];
  related: EmailCourseItem[];
  pack: EmailPackInfo;
} {
  const seen = new Set<string>();
  const selected: EmailCourseItem[] = [];

  for (const raw of rawCourses) {
    const slug = resolveCourseSlug(raw);
    if (!slug) continue;
    const course = getCourseBySlug(slug);
    if (!course) continue;
    const levelName = resolveLevelName(raw, course);
    const key = `${slug}::${levelName}`;
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push(toEmailItem(course, levelName, priceOverrides, promotions, schedules, pais));
  }

  if (selected.length === 0) {
    const fallback = getCourseBySlug("analisis-de-datos");
    if (fallback) {
      selected.push(
        toEmailItem(fallback, fallback.levels?.[0]?.name || "Básico", priceOverrides, promotions, schedules, pais)
      );
    }
  }

  selected.sort((a, b) => {
    if (a.slug === "analisis-de-datos" && b.slug !== "analisis-de-datos") return -1;
    if (b.slug === "analisis-de-datos" && a.slug !== "analisis-de-datos") return 1;
    return 0;
  });

  const quotedSlugs = new Set(selected.map((c) => c.slug));
  const primary = selected[0];
  const relatedOrder = [
    ...(RELATED_BY_SLUG[primary?.slug || ""] || DEFAULT_RELATED),
    ...DEFAULT_RELATED,
  ];

  const related: EmailCourseItem[] = [];
  const relatedSeen = new Set<string>();
  for (const slug of relatedOrder) {
    if (quotedSlugs.has(slug) || relatedSeen.has(slug)) continue;
    if (slug === "analitica-mineria") continue;
    const course = getCourseBySlug(slug);
    if (!course) continue;
    relatedSeen.add(slug);
    related.push(
      toEmailItem(course, course.levels?.[0]?.name || "Básico", priceOverrides, promotions, schedules, pais)
    );
    if (related.length >= 3) break;
  }

  const hasIndividualStack = selected.some((c) =>
    ["power-bi", "sql-server", "python"].includes(c.slug)
  );
  const hasPack = selected.some((c) => c.slug === "analisis-de-datos");
  const showPackRecommendation = hasIndividualStack && !hasPack;

  let pack: EmailPackInfo = {
    showPackRecommendation: false,
    origPrice: "$0",
    offerPrice: "$0",
    savingPercent: 0,
    url: coursePublicUrl(pais, "analisis-de-datos"),
    checkoutUrl: checkoutPublicUrl(pais, "analisis-de-datos"),
  };

  if (showPackRecommendation) {
    const iso = normalizarPais(pais);
    const packPricing = presentedPrice("analisis-de-datos", "Básico", priceOverrides, promotions, iso);
    const individualVal = selected[0]?.finalPriceValue || 0;
    const decimales = getPais(iso).decimales;
    const diffRaw = individualVal > 0 && packPricing.finalPriceValue > 0
      ? Math.round((individualVal * 3 - packPricing.finalPriceValue) * 10 ** decimales) / 10 ** decimales
      : 0;
    const savingsVsThree =
      diffRaw > 0
        ? `Ahorras ${montoConCodigo(iso, diffRaw)} frente a 3 cursos`
        : "Valor preferencial por los 3 cursos";
    const savingBadge =
      packPricing.hasDiscount && packPricing.discountPercent > 0
        ? `${packPricing.discountPercent}% vs lista · Pagas 2 y llevas 3`
        : "3 cursos · 60 horas en vivo";

    pack = {
      showPackRecommendation: true,
      origPrice: packPricing.originalPrice,
      offerPrice: packPricing.finalPrice,
      savingPercent: packPricing.discountPercent,
      url: coursePublicUrl(iso, "analisis-de-datos"),
      checkoutUrl: checkoutPublicUrl(iso, "analisis-de-datos"),
      hasDiscount: packPricing.hasDiscount,
      savingBadge,
      savingsVsThree,
    };
  }

  const relatedWithoutPackDup = pack.showPackRecommendation
    ? related.filter((c) => c.slug !== "analisis-de-datos")
    : related;

  return { selected, related: relatedWithoutPackDup, pack };
}
