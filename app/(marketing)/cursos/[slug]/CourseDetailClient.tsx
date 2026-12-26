"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import CourseImage from "@/components/shared/CourseImage";
import CourseGallery from "@/components/marketing/CourseGallery";
import CourseHeroVideo from "@/components/marketing/CourseHeroVideo";
import { BackToCourses, CourseSections } from "@/components/marketing/public/CourseTools";
import WhatsAppGlyph from "@/components/marketing/WhatsAppGlyph";
import { hasCourseGallery } from "@/lib/data/course-gallery";
import { getCourseHeroVideo } from "@/lib/data/course-videos";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Gift,
  MessageCircle,
} from "lucide-react";
import type { Course } from "@/lib/data/courses";
import { PRUEBA_SOCIAL } from "@/config/prueba-social";
import type { CourseSyllabusData } from "@/lib/data/syllabuses/types";
import {
  advancedHeading,
  checkoutLevelName,
  empresaQuotePath,
  isTieredCourse,
  offerSyllabusLevel,
  OPEN_LEVEL_NAME,
  levelsForView,
  levelIntro,
  syllabusIndexForLevel,
  type CourseOfferView,
} from "@/lib/data/course-views";
import TemarioSection from "@/components/marketing/temario/TemarioSection";
const NotifyNextDate = dynamic(() => import("@/components/marketing/NotifyNextDate"));
const CourseContactForm = dynamic(() => import("@/components/marketing/CourseContactForm"));
import {
  type CourseSchedule,
  OPEN_COHORT_LABEL,
  convertSchedule,
  getAllActiveSchedules,
} from "@/lib/data/course-schedules";
import { conHoraPais, zonaDe } from "@/lib/paises/horarios";
import {
  trackCourseView,
  trackCtaClick,
  trackGiftStart,
  trackTemario,
} from "@/lib/analytics/marketing";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { CourseCohortFacts, CourseCohortStrip } from "@/components/marketing/CourseCohortStrip";
import {
  CourseAudienceAndResults,
  renderInternalLinks,
} from "@/components/marketing/CourseAudienceClient";
import { courseCheckoutUrl } from "@/components/marketing/course-lead-helpers";
import { etiquetaBoton } from "@/config/textos";
import { usePaisRuta } from "@/lib/paises/cliente";
import { rutaLocal } from "@/lib/paises/rutas";
import {
  descuentoPublico,
  formatMoneda,
  localizarMercado,
  precioListaVenta,
  precioVenta,
  type PromocionAplicable,
} from "@/lib/paises/precios";
import { monedaPublica } from "@/config/pricing";
import type { DetalleCursoLocal } from "@/lib/paises/detalle-curso";
import { getPais, ISO_CHILE, muestraPrecioDirecto } from "@/config/paises";
import { cuotasSinInteres, textoCuotas } from "@/config/cuotas";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { courseBrochureUrl } from "@/lib/pricing-gate";
import { BrochureGateForm } from "@/components/marketing/BrochureGateForm";
import { CAMPANA_REGALOS_CONFIG, campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { calcularDescuentoTotalRegalo } from "@/lib/regalos/pricing";
import { GiftPromoPopover } from "@/components/regalos/GiftPromoPopover";
import { FinAnoBanner, FinAnoDialog } from "@/components/campanas/FinAno2x1";
import { useFinAno2x1 } from "@/components/campanas/useFinAno2x1";

const AuthModal = dynamic(() => import("@/components/shared/AuthModal"), { ssr: false });

export type RelatedCourseSummary = {
  slug: string;
  title: string;
  shortDesc: string;
  hours: number;
  level: string;
  image: string;
};

export type CourseSeoSummary = {
  h1?: string;
  h1Cl?: string;
  intro?: string;
  audience?: string;
};

function calcularMontoCuotaPais(iso: string, precio: number, numCuotas: number): number {
  if (numCuotas <= 0) return precio;
  if (precio % numCuotas === 0) return precio / numCuotas;
  const { decimales } = getPais(iso);
  return decimales > 0
    ? Math.round((precio / numCuotas) * 100) / 100
    : Math.round(precio / numCuotas);
}

/**
 * H1 de la vista `?para=empresas`. Nombra la capacitación in-company y el
 * curso; el país se localiza después con `localizarMercado`.
 */
function empresaHeading(course: Course): string {
  return course.slug === "power-bi"
    ? "Capacitación Power BI para empresas en Chile"
    : `Capacitación en ${course.title} para empresas en Chile`;
}

function formatSchedule(
  sch: CourseSchedule,
  timeZone: string,
  pais: string
): { date: string; days: string; time: string } {
  const conv = convertSchedule(sch.start_date, sch.schedule_time, sch.schedule_days, timeZone);
  return {
    date: conv.dateFormatted.charAt(0).toUpperCase() + conv.dateFormatted.slice(1),
    days: conv.days,
    time: conHoraPais(pais, conv.time),
  };
}

function LevelOvals({
  levels,
  selectedLevel,
  onLevel,
}: {
  levels: { name: string }[];
  selectedLevel: number;
  onLevel: (index: number) => void;
}) {
  if (levels.length < 2) return null;
  return (
    <div className="mb-5">
      <div className="flex gap-1 rounded-full border border-line bg-wash p-1">
        {levels.map((level, idx) => (
          <button
            key={`${level.name}-${idx}`}
            type="button"
            aria-pressed={selectedLevel === idx}
            onClick={() => onLevel(idx)}
            className={`flex-1 rounded-full px-2 py-2 text-xs font-semibold sm:text-sm ${
              selectedLevel === idx ? "bg-ink text-canvas" : "text-mute hover:text-ink"
            }`}
          >
            {level.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function normalizeLevelSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function levelIndex(course: Course, audience: CourseOfferView, levelName?: string) {
  const levels = levelsForView(course, audience);
  if (!levelName) return 0;
  const normalizedTarget = normalizeLevelSlug(levelName);
  const index = levels.findIndex(
    (level) =>
      level.name === levelName ||
      (normalizedTarget.length > 0 && normalizeLevelSlug(level.name) === normalizedTarget)
  );
  return index >= 0 ? index : 0;
}

/**
 * Vista que pide la URL (`#empresas`, `#nivel-avanzado`, o fallback `?para=empresas`, `?nivel=Intermedio`).
 *
 * La ficha se sirve como HTML estático cacheado, así que `page.tsx` ya no lee
 * `searchParams`: estos parámetros se aplican acá, una vez hidratada, con el
 * mismo resultado visible que tenían cuando los resolvía el servidor.
 *
 * Se lee `window.location.hash` y `window.location.search` a propósito:
 * `useSearchParams()` obligaría a un bail-out del contenido SEO a render en cliente.
 */
function readOfferFromUrl(): { para: CourseOfferView | null; nivel: string | null } {
  if (typeof window === "undefined") return { para: null, nivel: null };
  const hash = window.location.hash.trim();
  const params = new URLSearchParams(window.location.search);

  let para: CourseOfferView | null = null;
  let nivel: string | null = null;

  if (hash.toLowerCase() === "#empresas") {
    para = "empresas";
  } else if (/^#nivel-/i.test(hash)) {
    const slug = hash.slice("#nivel-".length).trim();
    if (slug) {
      para = "publico";
      nivel = slug;
    }
  }

  if (para === null) {
    const p = params.get("para");
    if (p !== null) para = p === "empresas" ? "empresas" : "publico";
  }
  if (nivel === null) {
    const n = params.get("nivel");
    if (n) nivel = n;
  }

  return { para, nivel };
}

export default function CourseDetailClient({
  course,
  syllabus,
  relatedCourses = [],
  initialSchedules,
  initialView = "publico",
  initialLevelName,
  courseSeo,
  introLocal,
  promotions = [],
  referenceDateIso,
  resumen,
  testimonios,
  certificadoEjemplo,
  tuProfesor,
  faq,
  h1Override,
}: {
  course: Course;
  syllabus: CourseSyllabusData;
  relatedCourses?: RelatedCourseSummary[];
  initialSchedules: CourseSchedule[];
  /**
   * Compatibilidad: la ficha se genera estática, así que el servidor ya no
   * deriva esta vista de `?para=`. Si llega, se usa como estado inicial; una
   * vez hidratada manda la URL (ver `readOfferFromUrl`).
   */
  initialView?: CourseOfferView;
  /** Igual que `initialView`, para `?nivel=`. */
  initialLevelName?: string;
  courseSeo?: CourseSeoSummary;
  introLocal?: string[] | null;
  detalleLocal?: DetalleCursoLocal;
  promotions?: readonly PromocionAplicable[];
  /** Fecha de referencia YYYY-MM-DD para evaluar la regla de inicio lejano (> 21 días). */
  referenceDateIso?: string;
  /** Bloque «En resumen» renderizado en el servidor (100% SSR HTML). */
  resumen?: ReactNode;
  /** Citas de alumnos, renderizadas en el servidor. Van tras el profesor. */
  testimonios?: ReactNode;
  /** Ejemplo ilustrativo de certificado, renderizado en el servidor. */
  certificadoEjemplo?: ReactNode;
  /** Equipo docente renderizado en el servidor. */
  tuProfesor?: ReactNode;
  /** Preguntas frecuentes renderizadas en el servidor. */
  faq?: ReactNode;
  /** H1 específico de mercado para evitar canibalización en vistas públicas. */
  h1Override?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const startingView: CourseOfferView = initialView === "avanzado" ? "publico" : initialView;
  const [audience, setAudience] = useState<CourseOfferView>(startingView);
  const [selectedLevel, setSelectedLevel] = useState(() =>
    levelIndex(course, startingView, initialView === "avanzado" ? "Avanzado" : initialLevelName)
  );
  const view = audience;

  const chooseAudience = (next: CourseOfferView) => {
    setAudience(next);
    setSelectedLevel(0);
    const params = new URLSearchParams(window.location.search);
    params.delete("para");
    params.delete("nivel");
    const query = params.toString();
    const base = query ? `${pathname}?${query}` : pathname;
    const hash = next === "empresas" ? "#empresas" : "";
    window.history.replaceState(window.history.state, "", `${base}${hash}`);
  };
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authRedirect] = useState(`/cursos/${course.slug}`);
  const [isFreeTrial, setIsFreeTrial] = useState(false);
  const [schedules, setSchedules] = useState<CourseSchedule[]>(initialSchedules);
  const [selectedScheduleIndex, setSelectedScheduleIndex] = useState(0);
  const [isScheduleDropdownOpen, setIsScheduleDropdownOpen] = useState(false);
  const pais = usePaisRuta();
  const scheduleZone = zonaDe(pais);
  const tiered = isTieredCourse(course);
  const isEmpresa = view === "empresas";
  const levels = levelsForView(course, view);
  const catalogLevelCount = course.levels?.length ?? 0;

  // Gate de precios: antes de desbloquear no se muestran montos numéricos,
  // solo el porcentaje de descuento vigente; el desglose completo (arancel,
  // cuotas, valor por hora y Brochure PDF) recién aparece con `canSeePrice`.
  const { unlocked: priceUnlocked, unlock } = usePriceUnlock();
  const precioDirecto = muestraPrecioDirecto(pais);
  const canSeePrice = isLoggedIn || priceUnlocked || precioDirecto;
  const precioLocalCliente = precioVenta(pais, course.slug, promotions);
  const precioListaCliente = precioListaVenta(pais, course.slug, promotions);
  const descuentoLocalCliente = descuentoPublico(pais, course.slug, promotions);
  const brochureUrl = courseBrochureUrl(course.slug, pais);
  const numCuotas = cuotasSinInteres(pais);
  const giftCampaignActive = campanaRegalosActiva();
  const finAno = useFinAno2x1(pais === ISO_CHILE && !isEmpresa);
  const [finAnoOpen, setFinAnoOpen] = useState(false);
  const [giftDetailsOpen, setGiftDetailsOpen] = useState(false);
  const totalGiftDiscountPct = calcularDescuentoTotalRegalo({
    existingDiscountPct: descuentoLocalCliente,
    giftDiscountPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
    permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
  });
  const giftCourseHref = `/regalo/comprar?curso=${encodeURIComponent(course.slug)}&nivel=${encodeURIComponent(checkoutLevelName(course, levels[selectedLevel]?.name) ?? "")}${pais !== ISO_CHILE ? `&pais=${encodeURIComponent(pais)}` : ""}`;

  // Particular: la compra siempre está disponible (haya o no fecha publicada),
  // tanto con sesión iniciada como en modo invitado directamente en /pago.
  const checkoutLabel = isLoggedIn
    ? etiquetaBoton(pais, "Comprar ahora")
    : etiquetaBoton(pais, "Inscribirse");

  const handleCheckoutCTA = () => {
    const picked = levels[selectedLevel];
    const levelName = checkoutLevelName(course, picked?.name);
    const dest = courseCheckoutUrl(course.slug, levelName, pais);
    trackCtaClick(checkoutLabel, "course_detail_sidebar", {
      course_slug: course.slug,
    });

    router.push(dest);
  };

  useEffect(() => {
    const valor = precioVenta(pais, course.slug, promotions);
    trackCourseView(
      course.slug,
      course.title,
      valor ?? undefined,
      pais,
      monedaPublica(pais)
    );
  }, [course.slug, course.title, pais, promotions]);

  // `?para=` y `?nivel=` se aplican una sola vez, ya hidratada la ficha: el
  // HTML cacheado es el de la vista pública y el cliente ajusta audiencia y
  // nivel sin volver a pedir la página. El ref evita que un refresh de props
  // (misma ficha) pise el nivel que eligió el visitante.
  const urlOfferApplied = useRef(false);
  useEffect(() => {
    const syncOffer = () => {
      const fromUrl = readOfferFromUrl();
      if (fromUrl.para === null && fromUrl.nivel === null) return;
      const nextAudience = fromUrl.para ?? startingView;
      if (fromUrl.para !== null) setAudience(nextAudience);
      if (fromUrl.nivel !== null) {
        setSelectedLevel(levelIndex(course, nextAudience, fromUrl.nivel));
      } else if (fromUrl.para === "empresas") {
        setSelectedLevel(0);
      }
    };

    if (!urlOfferApplied.current) {
      urlOfferApplied.current = true;
      syncOffer();
    }
    window.addEventListener("hashchange", syncOffer);
    return () => window.removeEventListener("hashchange", syncOffer);
  }, [course, startingView]);

  useEffect(() => {
    const hasSessionCookie =
      typeof document !== "undefined" &&
      document.cookie.split(";").some((cookie) => cookie.trim().startsWith("sb-"));
    if (!hasSessionCookie) return;

    let cancelled = false;
    let subscription: { unsubscribe: () => void } | null = null;

    import("@/lib/supabase/client").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient();
      supabase.auth.getUser().then(async ({ data }) => {
        if (cancelled) return;
        setIsLoggedIn(!!data.user);
        if (data.user) {
          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("subscription_plan, subscription_start_at")
              .eq("id", data.user.id)
              .single();
            if (profile?.subscription_start_at && !cancelled) {
              const daysSinceStart =
                (Date.now() - new Date(profile.subscription_start_at).getTime()) / (1000 * 60 * 60 * 24);
              if (daysSinceStart <= 7) setIsFreeTrial(true);
            }
          } catch {
            /* profile optional */
          }
        }
      });
      const authSub = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN") {
          setIsLoggedIn(true);
          setShowAuthModal(false);
        } else if (event === "SIGNED_OUT") {
          setIsLoggedIn(false);
        }
      });
      subscription = authSub.data.subscription;
    });

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setSchedules(initialSchedules);
  }, [initialSchedules]);

  const nextCheckoutUrl = courseCheckoutUrl(
    course.slug,
    checkoutLevelName(course, levels[selectedLevel]?.name),
    pais
  );
  useEffect(() => {
    if (!isLoggedIn) return;
    router.prefetch(nextCheckoutUrl);
  }, [isLoggedIn, nextCheckoutUrl, router]);

  const activeLevel = levels[selectedLevel] || null;
  const syllabusIndex = syllabusIndexForLevel(course, activeLevel?.name);
  const offerSyllabus =
    tiered && view !== "empresas"
      ? offerSyllabusLevel(course, activeLevel?.name === "Avanzado" ? "avanzado" : "publico")
      : null;

  const levelSchedules = useMemo(() => {
    if (!activeLevel) return [];
    const storedLevel = activeLevel.name === OPEN_LEVEL_NAME ? "Básico" : activeLevel.name;
    const openCohorts = view !== "empresas" && activeLevel.name === OPEN_LEVEL_NAME;
    if (course.slug === "analisis-de-datos") {
      const adSchedules = schedules.filter(
        (s) =>
          ["sql-server", "power-bi", "python"].includes(s.course_slug) &&
          (openCohorts ? s.level_name === "Básico" || s.level_name === "Intermedio" : s.level_name === storedLevel)
      );
      return getAllActiveSchedules(adSchedules);
    }
    const matched = schedules.filter((s) => {
      if (s.course_slug !== course.slug) return false;
      if (catalogLevelCount <= 1) return true;
      if (openCohorts) return s.level_name === "Básico" || s.level_name === "Intermedio";
      return s.level_name === storedLevel;
    });
    return getAllActiveSchedules(matched);
  }, [schedules, activeLevel, course.slug, catalogLevelCount, view]);

  // Solo fechas reales que llegan por props desde la BD (`schedules`). Nunca
  // fechas estáticas ni inventadas: si no hay ninguna futura, la tarjeta ofrece
  // «Avísame cuando abra la próxima fecha».
  const activeSchedulesList = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return levelSchedules.filter((s) => new Date(`${s.start_date}T12:00:00`) >= today);
  }, [levelSchedules]);

  const levelSchedule = activeSchedulesList[selectedScheduleIndex] || activeSchedulesList[0] || null;
  const esInicioLejano =
    pais === ISO_CHILE &&
    view !== "empresas" &&
    new Set(["power-bi", "python", "analisis-de-datos", "sql-server"]).has(course.slug) &&
    Boolean(levelSchedule?.start_date) &&
    Date.parse(`${levelSchedule!.start_date}T12:00:00Z`) -
      Date.parse(`${referenceDateIso ?? new Date().toISOString().slice(0, 10)}T12:00:00Z`) >
      21 * 86_400_000;
  const whatsappClaseGratisTexto = `Hola, quiero la clase gratis del curso ${course.title} (${rutaLocal(pais, `/cursos/${course.slug}`)}) desde Chile [ref:${course.slug}]`;

  useEffect(() => {
    setSelectedScheduleIndex(0);
  }, [selectedLevel, activeSchedulesList.length]);

  const hours = activeLevel?.durationHours || course.durationHours;
  // Precio por hora de clase: mismo criterio que la calculadora pública.
  const precioHora =
    precioLocalCliente != null && hours > 0 ? Math.round(precioLocalCliente / hours) : null;
  const outcomes = activeLevel?.whatYouLearn?.length ? activeLevel.whatYouLearn : course.whatYouLearn;
  const nextStart = levelSchedule ? formatSchedule(levelSchedule, scheduleZone, pais) : null;
  const h1Base = (pais === ISO_CHILE && courseSeo?.h1Cl) || courseSeo?.h1 || course.title;
  const heading =
    view === "publico" && h1Override
      ? h1Override
      : localizarMercado(
          view === "empresas"
            ? empresaHeading(course)
            : view === "avanzado"
              ? advancedHeading(h1Base)
              : h1Base,
          pais
        );
  const introPais = view === "publico" ? introLocal ?? null : null;
  const introParagraphs =
    view === "publico"
      ? (introPais ?? (localizarMercado(courseSeo?.intro || "", pais).split("\n\n").filter(Boolean) ?? []))
      : [];
  const offerLead =
    view === "avanzado"
      ? levelIntro(course, "Avanzado") || course.shortDescription
      : view === "empresas"
        ? tiered
          ? `Capacitación de ${course.title} para equipos. Básico, intermedio y avanzado, en vivo.`
          : course.slug === "analisis-de-datos"
            ? "Capacitación de Análisis de Datos para tu equipo. Dos niveles de 60 horas (básico-intermedio y avanzado) con SQL Server, Power BI y Python, y el tamaño de equipo que necesites."
            : `Capacitación de ${course.title} para equipos. ${course.shortDescription}`
        : (pais === "pe" ? introPais?.[0] : undefined) || course.shortDescription?.trim() || introParagraphs[0] || "";
  const offerMore =
    view === "publico" && pais === "pe" && introPais
      ? introPais.slice(1)
      : view === "publico" && course.shortDescription?.trim()
        ? introParagraphs
        : view === "publico"
          ? introParagraphs.slice(1)
          : [];
  const quoteHref = rutaLocal(pais, empresaQuotePath(course.slug, activeLevel?.name));
  // Vista de cotización de empresas (sin nivel): es el destino de «Factura
  // disponible para empresas» del bloque de precio.
  const facturaHref = rutaLocal(pais, empresaQuotePath(course.slug));
  const includes = [
    "Clases en vivo por Zoom",
    hours ? `${hours} horas de formación` : "Formación en vivo",
    "Campus virtual con clases y material para practicar durante el curso",
    "Certificado al completar",
    "Proyectos con datos reales",
  ];

  const hasGallery = hasCourseGallery(course.slug);
  const heroVideo = getCourseHeroVideo(course.slug);

  // Estados Unidos muestra el precio sin formulario y arriba del PDF de
  // temario; el resto de los mercados lo muestra debajo, tras el gate.
  const bloquePrecio =
    !isEmpresa && precioDirecto && precioLocalCliente != null ? (
      <div className="mb-5 space-y-1 leading-snug">
        {precioListaCliente != null && precioListaCliente > precioLocalCliente ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-faint line-through">{formatMoneda(pais, precioListaCliente)}</span>
            {descuentoLocalCliente > 0 ? (
              <span className="rounded-full bg-wash px-2 py-0.5 text-[11px] font-semibold text-ink">
                {descuentoLocalCliente}% off
              </span>
            ) : null}
          </div>
        ) : null}
        <p className="flex items-baseline gap-2">
          <span className={`${precioDirecto ? "text-3xl" : "text-lg"} font-bold tracking-tight text-ink`}>
            {formatMoneda(pais, precioLocalCliente)}
          </span>
          <span className="text-[11px] text-faint">
            {precioDirecto
              ? `${monedaPublica(pais)} · precio del curso`
              : precioListaCliente != null && precioListaCliente > precioLocalCliente
                ? "arancel del curso"
                : "precio normal"}
          </span>
        </p>
        {numCuotas > 0 ? (
          <p className="text-xs text-mute">
            {formatMoneda(pais, calcularMontoCuotaPais(pais, precioLocalCliente, numCuotas))} en{" "}
            {textoCuotas(pais)}
          </p>
        ) : null}
        {precioHora != null ? (
          <p className="text-xs text-mute">
            ≈ {formatMoneda(pais, precioHora)} por hora de clase
          </p>
        ) : null}
        {!precioDirecto ? (
          <p className="text-xs text-mute">
            Clase gratis · coordínala por WhatsApp
          </p>
        ) : null}
        <p className="text-xs text-mute">
          <Link
            href={facturaHref}
            className="font-semibold text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
          >
            Factura disponible para empresas
          </Link>
        </p>
      </div>
    ) : null;

  return (
    <>
      {finAno && <FinAnoBanner onClick={() => setFinAnoOpen(true)} />}
      {finAno && finAnoOpen && (
        <FinAnoDialog courseSlug={course.slug} courseTitle={course.title} location="ficha" onClose={() => setFinAnoOpen(false)} />
      )}
      <section data-course-content="" className="bg-canvas px-4 pt-3 sm:px-6 sm:pt-8 lg:px-8 lg:pt-14">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="contents lg:col-span-7 lg:block lg:min-w-0">
            <div className="min-w-0" data-course-intro="">
              <BackToCourses href={rutaLocal(pais, "/cursos")} />
              {view === "empresas" ? (
                <p className="mb-3 text-sm font-semibold text-mute">Para empresas</p>
              ) : view === "avanzado" ? (
                <p className="mb-3 text-sm font-semibold text-mute">Curso avanzado</p>
              ) : null}
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                {heading}
              </h1>
              {course.slug === "claude" && pais === ISO_CHILE && view === "publico" ? (
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-mute">
                  20 horas para usar Claude en tu trabajo de verdad: planillas, presentaciones, correos y tareas repetidas. Sin saber programar.
                </p>
              ) : null}

              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-mute lg:mt-6">
                <li className="inline-flex items-center gap-1.5">
                  <Clock size={15} /> {hours} h
                </li>
                <li>En vivo por Zoom</li>
                <li>Certificado</li>
                {activeLevel ? (
                  <li>
                    {course.slug === "claude" &&
                    pais === ISO_CHILE &&
                    activeLevel.name === "Completo"
                      ? "Programa de nivel único"
                      : activeLevel.name}
                  </li>
                ) : null}
              </ul>

              {!isEmpresa && (descuentoLocalCliente > 0 || giftCampaignActive || finAno) ? (
                <div data-course-offer="" className="mt-3.5 flex flex-wrap items-center gap-2">
                  {descuentoLocalCliente > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D]/10 px-3 py-1 text-xs font-semibold text-[#126c34]">
                      {descuentoLocalCliente}% off
                      {giftCampaignActive && !finAno ? ` · vigente ${CAMPANA_REGALOS_CONFIG.finTextoCorto}` : " vigente"}
                    </span>
                  ) : null}
                  {finAno ? (
                    <button type="button" onClick={() => setFinAnoOpen(true)} aria-haspopup="dialog"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#edf2ff] px-3 text-[13px] font-semibold text-[#1b379e]">
                      <Gift size={15} aria-hidden /> Fin de Año 2×1
                    </button>
                  ) : giftCampaignActive ? (
                    <Link
                      href={giftCourseHref}
                      onClick={() =>
                        trackGiftStart({
                          course_slug: course.slug,
                          location: "course_detail_title",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1 text-xs font-semibold text-[#0B63C5] no-underline transition-colors hover:bg-[#E0F2FE]"
                    >
                      <Gift size={13} aria-hidden />
                      {descuentoLocalCliente > 0
                        ? `Regalar: ${totalGiftDiscountPct}% off total (+${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% extra)`
                        : `Regalar: ${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% off · ${CAMPANA_REGALOS_CONFIG.finTextoCorto}`}
                    </Link>
                  ) : null}
                </div>
              ) : null}

              {pais === "co" && course.slug === "power-bi" && view === "publico" ? (
                <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-medium text-ink">
                  <span>Valor referencial en COP (en el PDF «Temario y precios»)</span>
                  <span aria-hidden className="text-faint">·</span>
                  <span className="font-semibold">Pago en 3 cuotas sin interés</span>
                </p>
              ) : null}

              {/* En móvil los CTA del curso viven en la barra fija inferior
                  (BarraFijaFicha). La vista empresas no tiene barra: conserva
                  sus dos botones aquí. */}
              {isEmpresa ? (
                <div
                  data-testid="ficha-hero-cta-mobile"
                  className="mt-5 flex flex-col gap-2.5 sm:flex-row lg:hidden"
                >
                  <Link
                    href={quoteHref}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-canvas no-underline transition-transform active:scale-[0.98]"
                  >
                    Cotizar para mi empresa
                    <ArrowRight size={16} aria-hidden />
                  </Link>
                  <WhatsAppCta
                    page={rutaLocal(pais, `/cursos/${course.slug}#empresas`)}
                    intent="empresas"
                    course={`${course.title} (${rutaLocal(pais, `/cursos/${course.slug}`)})`}
                    courseSlug={course.slug}
                    country={pais}
                    ctaPosition="curso_hero"
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong bg-paper px-5 text-sm font-semibold text-ink no-underline hover:bg-wash"
                  >
                    <MessageCircle size={16} aria-hidden />
                    Hablar por WhatsApp
                  </WhatsAppCta>
                </div>
              ) : null}

              {heroVideo ? (
                <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[26px] border border-line bg-wash">
                  <CourseHeroVideo
                    slug={course.slug}
                    title={course.title}
                    video={heroVideo}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                </div>
              ) : hasGallery ? (
                <CourseGallery
                  slug={course.slug}
                  title={course.title}
                  coverSrc={course.imageUrl}
                  coverAlt={course.title}
                />
              ) : (
                <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[26px] border border-line bg-wash">
                  <CourseImage
                    src={course.imageUrl}
                    alt={course.title}
                    fill
                    preload
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <CourseSections />
            <div data-course-dates="" className="order-2 min-w-0 max-lg:-mt-10 lg:hidden">
              <CourseCohortStrip
                pending={false}
                startLabel={nextStart?.date ?? OPEN_COHORT_LABEL}
                days={nextStart?.days ?? null}
                time={nextStart?.time ?? null}
              />
            </div>

            <div id="detalle-curso" className="cv-auto order-4 min-w-0 max-lg:-mt-12 lg:order-none">
              {resumen}
              <CourseAudienceAndResults
                course={course}
                syllabus={syllabus}
                selectedLevel={syllabusIndex}
                results={outcomes}
                levelLabel={
                  view === "avanzado" ? "Curso avanzado" : offerSyllabus ? offerSyllabus.label : undefined
                }
                levelContent={offerSyllabus ?? undefined}
                showLadderNote={view === "empresas" || !tiered}
                seoAudience={courseSeo?.audience}
              />
            </div>
          </div>

          <aside id="inscripcion" className="order-3 min-w-0 scroll-mt-24 lg:order-none lg:col-span-5 lg:row-span-2">
            <span id="precios" className="scroll-mt-24" aria-hidden="true" />
            <div className="rounded-[26px] border border-line bg-paper p-5 shadow-[0_20px_60px_rgba(23,23,22,0.06)] sm:p-6 lg:sticky lg:top-[var(--sticky-below-nav,6rem)] lg:max-h-[calc(100vh_-_var(--sticky-below-nav,6rem)_-_1.5rem)] lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin] lg:transition-[top] lg:duration-300 lg:ease-out motion-reduce:transition-none">
              <div className="mb-4 flex justify-start">
                {isEmpresa ? (
                  <button
                    type="button"
                    onClick={() => chooseAudience("publico")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-ink"
                  >
                    <span aria-hidden>←</span> Ver curso individual
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => chooseAudience("empresas")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-ink"
                  >
                    Ver {course.title} como empresa <span aria-hidden>→</span>
                  </button>
                )}
              </div>
              <LevelOvals
                levels={levels}
                selectedLevel={selectedLevel}
                onLevel={setSelectedLevel}
              />

              <div className="relative mb-4">
                <p className="mb-2 text-sm font-medium text-ink">Próxima fecha</p>
                {activeSchedulesList.length === 0 ? (
                  <NotifyNextDate
                    variant="button"
                    courseSlug={course.slug}
                    courseTitle={course.title}
                    levelName={activeLevel?.name}
                    pais={pais}
                    ctaLocation="course_detail_sidebar"
                    className="w-full sm:[&>button]:w-full"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsScheduleDropdownOpen((v) => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-line-strong bg-canvas px-3 py-3 text-left"
                  >
                    <span className="flex min-w-0 items-start gap-2.5">
                      <Calendar size={16} className="mt-0.5 shrink-0 text-ink" />
                      {nextStart ? (
                        <span>
                          <span className="block text-sm font-semibold text-ink">{nextStart.date}</span>
                          <span className="mt-0.5 block text-xs text-mute">
                            {nextStart.days} · {nextStart.time}
                            {view === "publico" && tiered && levelSchedule?.level_name
                              ? ` · ${levelSchedule.level_name}`
                              : ""}
                          </span>
                          {levelSchedule?.max_students ? (
                            <span className="mt-0.5 block text-xs text-faint">
                              Grupo de máximo {levelSchedule.max_students} alumnos
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </span>
                    {activeSchedulesList.length > 1 ? (
                      <ChevronDown size={16} className={`shrink-0 text-faint ${isScheduleDropdownOpen ? "rotate-180" : ""}`} />
                    ) : null}
                  </button>
                )}

                {isScheduleDropdownOpen && activeSchedulesList.length > 0 ? (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsScheduleDropdownOpen(false)} />
                    <div className="absolute left-0 right-0 z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-line bg-paper py-1 shadow-[0_16px_40px_rgba(23,23,22,0.10)]">
                      {activeSchedulesList.map((sch, idx) => {
                        const conv = formatSchedule(sch, scheduleZone, pais);
                        return (
                          <button
                            key={sch.id || idx}
                            type="button"
                            onClick={() => {
                              setSelectedScheduleIndex(idx);
                              setIsScheduleDropdownOpen(false);
                            }}
                            className={`flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm ${
                              selectedScheduleIndex === idx ? "bg-wash" : "hover:bg-wash"
                            }`}
                          >
                            <Clock size={14} className="mt-0.5 shrink-0" />
                            <span>
                              <span className="block font-semibold text-ink">{conv.date}</span>
                              <span className="text-xs text-mute">
                                {conv.days} · {conv.time}
                                {view === "publico" && tiered && sch.level_name ? ` · ${sch.level_name}` : ""}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : null}
              </div>

              {precioDirecto && bloquePrecio ? (
                <div className="border-t border-line pt-5">{bloquePrecio}</div>
              ) : null}

              <div className="mb-5 border-t border-line pt-5">
                {/* Antes del gate mostramos solo el porcentaje de descuento
                    vigente cuando el país tiene arancel publicado; el monto, el
                    desglose completo y el Brochure PDF quedan detrás de
                    `canSeePrice`. Aquí se distingue empresa, país sin arancel
                    aprobado (Paraguay) y venta individual con formulario. */}
                {isEmpresa ? (
                  <p className="text-sm leading-relaxed text-mute">
                    {tiered
                      ? "La cotización incluye básico, intermedio y avanzado. Eliges los niveles y el tamaño del equipo."
                      : course.slug === "analisis-de-datos"
                        ? "La cotización incluye los dos niveles de 60 horas. Eliges el nivel y el tamaño del equipo."
                        : "Armamos la cotización según el equipo y el calendario de tu empresa."}
                  </p>
                ) : (
                  <>
                    {esInicioLejano ? (
                      <div className="mb-4 lg:hidden">
                        <WhatsAppCta
                          page={rutaLocal(pais, `/cursos/${course.slug}`)}
                          intent="curso"
                          course={`${course.title} (${rutaLocal(pais, `/cursos/${course.slug}`)})`}
                          courseSlug={course.slug}
                          country={pais}
                          ctaPosition="curso_inscripcion_top"
                          customText={whatsappClaseGratisTexto}
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-canvas no-underline transition-transform active:scale-[0.98]"
                        >
                          <MessageCircle size={16} aria-hidden />
                          Agenda tu clase gratis
                        </WhatsAppCta>
                      </div>
                    ) : null}
                    {finAno ? (
                      <div className="mb-4 text-center">
                        <button type="button" onClick={() => setFinAnoOpen(true)} aria-haspopup="dialog"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#254ac9] px-4 py-2 text-[15px] font-semibold text-white hover:bg-[#1b3490]">
                          <Gift size={18} aria-hidden /> Quiero mi 2×1 de Fin de Año
                        </button>
                        <p className="mt-2 text-[13px] text-mute">Elige tu segundo curso gratis al pagar.</p>
                      </div>
                    ) : precioLocalCliente != null ? (
                      <div className="mb-4 text-center">
                        <Link
                          href={giftCourseHref}
                          onClick={() =>
                            trackGiftStart({
                              course_slug: course.slug,
                              location: "course_detail_sidebar_top",
                            })
                          }
                          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-semibold tracking-tight text-white no-underline transition hover:bg-neutral-800 active:scale-[0.98] motion-reduce:transition-none"
                        >
                          <Gift size={18} aria-hidden />
                          Comprar como regalo
                          <ArrowRight size={16} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                        </Link>
                        {giftCampaignActive ? (
                          <>
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              onClick={() => setGiftDetailsOpen(true)}
                              className="inline-flex min-h-9 flex-wrap items-center justify-center gap-x-2 text-[13px] tracking-tight text-mute hover:text-ink"
                            >
                              <span>{totalGiftDiscountPct}% de descuento{descuentoLocalCliente > 0 ? " total" : ""}</span>
                              <span className="font-medium text-ink underline decoration-neutral-300 underline-offset-4">Ver beneficios</span>
                            </button>
                            <GiftPromoPopover
                              open={giftDetailsOpen}
                              onClose={() => setGiftDetailsOpen(false)}
                              courseSlug={course.slug}
                              courseTitle={course.title}
                              existingDiscountPct={descuentoLocalCliente}
                              giftHref={giftCourseHref}
                              location="course_detail_sidebar_top"
                            />
                          </>
                        ) : null}
                      </div>
                    ) : null}
                    {precioLocalCliente == null ? (
                      // Paraguay todavía no tiene monto aprobado: se consulta por WhatsApp.
                      <div id="solicitar-temario">
                        <p className="text-sm leading-relaxed text-mute">
                          El valor de este curso se confirma por WhatsApp según tu país.
                        </p>
                        <WhatsAppCta
                          page={`/cursos/${course.slug}`}
                          intent="curso"
                          course={course.title}
                          courseSlug={course.slug}
                          country={pais}
                          ctaPosition="curso_ayuda"
                          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-canvas no-underline"
                        >
                          <MessageCircle size={16} />
                          Consultar el valor
                        </WhatsAppCta>
                      </div>
                    ) : (
                      <div id="solicitar-temario">
                        <BrochureGateForm
                          slug={course.slug}
                          courseTitle={course.title}
                          pais={pais}
                          source="course_detail_gate"
                          buttonLabel={precioDirecto ? "Descargar temario (PDF)" : "Ver temario y precios"}
                          idPrefix="brochure-gate"
                          onUnlocked={() => unlock()}
                        />
                        {!precioDirecto ? (
                          <p className="mt-3 text-center text-[11px] leading-relaxed text-mute">
                            {numCuotas > 0 ? `Pago en ${textoCuotas(pais)} · ` : ""}
                            Clase gratis ·{" "}
                            <Link
                              href={facturaHref}
                              className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-ink"
                            >
                              Factura empresas
                            </Link>
                          </p>
                        ) : null}
                        <div className="mt-3.5 text-center">
                          <p className="text-xs text-mute">{PRUEBA_SOCIAL.leyendaCorta}</p>
                          <p className="mt-2 text-xs font-medium text-mute">
                            {precioDirecto ? "¿Listo para empezar?" : "¿Ya viste el temario y los precios?"}
                          </p>
                          <button
                            type="button"
                            onClick={handleCheckoutCTA}
                            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-canvas text-sm font-semibold text-ink hover:bg-wash"
                          >
                            Inscribirme ahora
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {isEmpresa ? (
                <>
                  <Link
                    href={quoteHref}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-canvas no-underline transition-transform active:scale-[0.98]"
                  >
                    Cotizar para mi empresa
                    <ArrowRight size={16} />
                  </Link>
                  <WhatsAppCta
                    page={rutaLocal(pais, `/cursos/${course.slug}#empresas`)}
                    intent="empresas"
                    course={course.title}
                    courseSlug={course.slug}
                    country={pais}
                    ctaPosition="curso_ayuda"
                    className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-canvas text-sm font-medium text-ink no-underline hover:bg-wash"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </WhatsAppCta>
                </>
              ) : null}

              <CourseCardDescription lead={offerLead} more={offerMore} pais={pais} />

              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line pt-4 text-[13px] leading-snug text-ink">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <Check size={13} className="mt-0.5 shrink-0" strokeWidth={2.4} />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-semibold text-ink">
                <a href="#temario" className="inline-flex items-center gap-1.5 no-underline hover:text-mute">
                  <BookOpen size={15} /> Temario
                </a>
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackTemario({
                      action: "view",
                      course: course.slug,
                      country: pais,
                      location: "ficha_sidebar",
                    })
                  }
                  className="inline-flex items-center gap-1.5 no-underline hover:text-mute"
                >
                  <FileText size={15} /> Temario y precios (PDF)
                </a>
                {course.slug === "power-bi" ? (
                  <Link
                    href="#plantilla-power-bi"
                    className="inline-flex items-center gap-1.5 no-underline hover:text-mute"
                  >
                    <FileText size={15} /> Plantilla CSV gratis
                  </Link>
                ) : null}
              </div>
            </div>
          </aside>

          <div className="cv-auto order-5 min-w-0 lg:order-none lg:col-span-7">
            <TemarioSection
              course={course}
              syllabus={syllabus}
              selectedLevel={syllabusIndex}
              isFreeTrial={isFreeTrial}
              embedded
              levelOverride={offerSyllabus ?? undefined}
            />
          </div>
        </div>
      </section>

      <div className="cv-auto">
        {tuProfesor}

        {testimonios}

        {certificadoEjemplo ? (
          <div className="border-t border-line bg-canvas px-4 pb-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1400px]">{certificadoEjemplo}</div>
          </div>
        ) : null}

        {view === "publico" ? faq : null}

        <CourseContactForm course={course} />
      </div>

      {relatedCourses.length > 0 && (
        <section className="cv-auto border-t border-line bg-canvas px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Otros cursos</h2>
            {/* En celular, carrusel horizontal: tres tarjetas apiladas ocupaban
                casi dos pantallas. */}
            <div className="mt-8 -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {relatedCourses.map((rc) => {
                return (
                  <Link
                    key={rc.slug}
                    href={rutaLocal(pais, `/cursos/${rc.slug}`)}
                    className="group w-[82%] shrink-0 snap-start overflow-hidden rounded-[26px] border border-line bg-paper no-underline transition-colors hover:border-ink/20 sm:w-auto"
                  >
                    <div className="relative aspect-video bg-wash">
                      <CourseImage src={rc.image} alt={rc.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    </div>
                    <div className="px-4 pt-4">
                      <CourseCohortFacts
                        slug={rc.slug}
                        schedules={schedules}
                        timeZone={scheduleZone}
                        pais={pais}
                        loaded
                        compact
                      />
                    </div>
                    <div className="px-6 py-5">
                      <p className="text-lg font-bold tracking-tight text-ink">{rc.title}</p>
                      <p className="mt-1 text-sm text-mute">{rc.shortDesc}</p>
                      <span className="mt-2 block text-sm font-semibold text-ink">Ver temario y precios →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {!isEmpresa ? (
        <BarraFijaFicha
          curso={course.title}
          cursoSlug={course.slug}
          pais={pais}
          resumen={[
            descuentoLocalCliente > 0 ? `${descuentoLocalCliente}% dcto.` : null,
            // "Lunes, 7 de diciembre de 2026" → "Inicia 7 dic": la barra es angosta.
            nextStart
              ? `Inicia ${nextStart.date.replace(/^[^,]+,\s*/, "").replace(/\s+de\s+\d{4}$/, "").replace(/\s+de\s+([a-záéíóú]{3})[a-záéíóú]*$/i, " $1").toLowerCase()}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
          brochureUrl={canSeePrice ? brochureUrl : null}
          giftHref={giftCourseHref}
          existingDiscountPct={descuentoLocalCliente}
          totalGiftDiscountPct={totalGiftDiscountPct}
          onFinAno={finAno ? () => setFinAnoOpen(true) : undefined}
          giftCampaignActive={giftCampaignActive}
        />
      ) : null}

      {showAuthModal ? (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          defaultTab="register"
          redirectUrl={authRedirect}
        />
      ) : null}
    </>
  );
}

function CourseCardDescription({ lead, more, pais }: { lead: string; more: string[]; pais: string }) {
  if (!lead && more.length === 0) return null;
  // En la tarjeta fija: entrada recortada (con «Ver más» para el resto) y
  // tipografía un punto más chica para que el formulario quede a la vista.
  return (
    <div className="mt-4 border-t border-line pt-4 text-[13px] leading-relaxed text-mute">
      {lead ? <p className={more.length > 0 ? "line-clamp-3" : undefined}>{renderInternalLinks(lead, pais)}</p> : null}
      {more.length > 0 ? (
        <details className="mt-2">
          <summary className="cursor-pointer text-[13px] font-semibold text-ink">Ver más</summary>
          <div className="mt-2 space-y-2">
            {more.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{renderInternalLinks(paragraph, pais)}</p>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

/**
 * Barra fija inferior de la ficha, solo en móvil y tablet (en escritorio la
 * columna derecha ya es fija). Está visible desde que se abre la ficha y solo
 * se esconde al llegar el footer o mientras se escribe en un formulario (el
 * teclado del teléfono la empujaría sobre los campos).
 *
 * Sin precio desbloqueado lleva al formulario; con precio, abre el brochure.
 * Como la barra ya trae WhatsApp, la burbuja flotante no se muestra en las
 * fichas que la tienen (regla `:has()` en `globals.css`).
 */
function BarraFijaFicha({
  curso,
  cursoSlug,
  pais,
  resumen,
  brochureUrl,
  whatsappCustomText,
  giftHref,
  existingDiscountPct,
  totalGiftDiscountPct,
  onFinAno,
  giftCampaignActive,
}: {
  curso: string;
  cursoSlug: string;
  pais: string;
  resumen: string;
  /** URL del brochure si el visitante ya puede ver precios; si no, null. */
  brochureUrl: string | null;
  whatsappCustomText?: string;
  giftHref: string;
  existingDiscountPct: number;
  totalGiftDiscountPct: number;
  onFinAno?: () => void;
  giftCampaignActive: boolean;
}) {
  const [footerVisible, setFooterVisible] = useState(false);
  const [escribiendo, setEscribiendo] = useState(false);
  const [giftPopoverOpen, setGiftPopoverOpen] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const esCampo = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("input:not([type=checkbox]):not([type=radio]), textarea, select");
    const alEnfocar = (e: FocusEvent) => setEscribiendo(esCampo(e.target));
    const alSalir = (e: FocusEvent) => {
      if (!esCampo(e.relatedTarget)) setEscribiendo(false);
    };
    document.addEventListener("focusin", alEnfocar);
    document.addEventListener("focusout", alSalir);
    return () => {
      document.removeEventListener("focusin", alEnfocar);
      document.removeEventListener("focusout", alSalir);
    };
  }, []);

  // Arranca abajo y sube apenas carga la ficha, como una hoja que se asoma.
  const [entro, setEntro] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setEntro(true), 350);
    return () => window.clearTimeout(t);
  }, []);

  const visible = entro && !footerVisible && !escribiendo;

  const principal =
    "inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-ink px-3 text-[13px] font-semibold text-canvas no-underline transition-transform active:scale-[0.98] sm:px-4 sm:text-sm";
  const regalarBtn =
    "inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#0B63C5] px-3.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(11,99,197,0.28)] transition-transform hover:bg-[#084B96] active:scale-[0.98] sm:text-sm";
  const whatsappIconBtn =
    "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#15803D] text-white shadow-[0_6px_16px_rgba(21,128,61,0.28)] no-underline transition-transform hover:bg-[#126c34] active:scale-[0.98]";

  return (
    <div
      role="region"
      aria-label="Temario, regalo y precios del curso"
      data-testid="ficha-barra-fija"
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 rounded-t-[26px] border-t ${
        giftCampaignActive ? "border-[#BAE6FD]" : "border-line"
      } bg-paper px-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-14px_40px_rgba(23,23,22,0.14)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="relative mx-auto max-w-xl">
        {/* Regalo flotante arriba a la derecha de la barra inferior */}
        {giftCampaignActive && !onFinAno ? (
          <div className="absolute -top-8 right-0 z-10">
            <div className="relative">
              <button
                type="button"
                onClick={() => setGiftPopoverOpen((v) => !v)}
                aria-expanded={giftPopoverOpen}
                aria-label="Ver beneficio de comprar como regalo"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#0B63C5] px-3 text-xs font-bold text-white shadow-[0_8px_20px_rgba(11,99,197,0.32)] transition-transform active:scale-95"
              >
                <Gift size={14} aria-hidden />
                <span>-{totalGiftDiscountPct}% regalo</span>
              </button>
              <GiftPromoPopover
                open={giftPopoverOpen}
                onClose={() => setGiftPopoverOpen(false)}
                placement="top-right"
                courseSlug={cursoSlug}
                courseTitle={curso}
                existingDiscountPct={existingDiscountPct}
                giftHref={giftHref}
                location="ficha_barra_fija_flotante"
              />
            </div>
          </div>
        ) : null}

        <div aria-hidden className="mx-auto mb-2 h-1 w-10 rounded-full bg-line-strong" />
        <div className="mb-2.5 flex items-center justify-between gap-2.5">
          <p className="min-w-0 truncate text-[15px] font-bold tracking-tight text-ink">{curso}</p>
          {resumen ? (
            <p className="inline-flex max-w-[58%] shrink-0 items-center gap-1.5 truncate rounded-full bg-[#15803D]/10 px-2.5 py-1 text-[11px] font-semibold text-[#126c34]">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" />
              <span className="truncate">{resumen}</span>
            </p>
          ) : null}
        </div>

        <div className="flex items-stretch gap-2">
          {brochureUrl ? (
            <a
              href={brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackTemario({ action: "view", course: cursoSlug, country: pais, location: "ficha_barra_fija" })
              }
              className={principal}
            >
              <FileText size={16} aria-hidden />
              <span className="truncate">Temario y precios</span>
            </a>
          ) : (
            <a href="#solicitar-temario" className={principal}>
              <FileText size={16} aria-hidden />
              <span className="truncate">Temario y precios</span>
            </a>
          )}

          {onFinAno || giftCampaignActive ? (
            <button
              type="button"
              onClick={onFinAno ?? (() => setGiftPopoverOpen((v) => !v))}
              aria-label={onFinAno ? "Ver 2×1 de Fin de Año" : "Regalar"}
              className={regalarBtn}
            >
              <Gift size={16} aria-hidden />
              <span>{onFinAno ? "2×1" : "Regalar"}</span>
            </button>
          ) : (
            <Link
              href={giftHref}
              onClick={() =>
                trackGiftStart({
                  course_slug: cursoSlug,
                  location: "ficha_barra_fija",
                })
              }
              className={regalarBtn}
            >
              <Gift size={16} aria-hidden />
              <span>Regalar</span>
            </Link>
          )}

          <WhatsAppCta
            page={`/cursos/${cursoSlug}`}
            intent="curso"
            course={curso}
            courseSlug={cursoSlug}
            country={pais}
            ctaPosition="curso_hero"
            customText={whatsappCustomText}
            aria-label="Consultar por WhatsApp"
            className={whatsappIconBtn}
          >
            <WhatsAppGlyph className="fill-current" />
            <span className="sr-only">Consultar por WhatsApp</span>
          </WhatsAppCta>
        </div>
      </div>
    </div>
  );
}
