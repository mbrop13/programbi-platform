"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Clock,
  Code2,
  Database,
  HandCoins,
  Layers,
  ListChecks,
  Lock,
  MessageCircle,
  Network,
  Play,
  Server,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import type { Course } from "@/lib/data/courses";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { trackCtaClick } from "@/lib/analytics/marketing";
import { usePaisRuta } from "@/lib/paises/cliente";
import { rutaLocal } from "@/lib/paises/rutas";
import {
  levelHours,
  normalizeTopic,
  type BenefitItem,
  type CourseSyllabusData,
  type SyllabusLevelContent,
  type SyllabusModule,
  type SyllabusModuleIcon,
  type SyllabusTopic,
} from "@/lib/data/syllabuses/types";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<SyllabusModuleIcon, LucideIcon> = {
  powerbi: BarChart3,
  sql: Database,
  python: Code2,
  excel: ListChecks,
  generic: Layers,
  star: Star,
  bot: Bot,
  chart: TrendingUp,
  server: Server,
  network: Network,
  bolt: Zap,
  finance: HandCoins,
  trending: TrendingUp,
};

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(24, 144, 255, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function benefitParts(item: BenefitItem): { title: string; description?: string } {
  if (typeof item === "string") return { title: item };
  return { title: item.title, description: item.description };
}

function topicBadge(topic: SyllabusTopic): string | null {
  if (topic.kind === "project") return "Proyecto";
  if (topic.kind === "ai") return "IA";
  if (topic.kind === "lab") return "Lab";
  if (topic.kind === "objective") return "Objetivo";
  if (topic.kind === "functions") return "Funciones";
  if (topic.kind === "problems") return "Práctica";
  return null;
}

function TopicRow({
  topic,
  locked,
}: {
  topic: SyllabusTopic;
  accent?: string;
  locked?: boolean;
}) {
  const badge = topicBadge(topic);
  const isSpecial = topic.kind === "objective" || topic.kind === "functions" || topic.kind === "problems";

  return (
    <li
      className={cn(
        "group/topic flex items-start gap-3 text-sm",
        locked ? "text-faint" : "text-mute"
      )}
    >
      <span
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
          locked ? "bg-wash text-faint" : "bg-wash text-ink"
        }`}
      >
        {locked ? (
          <Lock className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3 fill-current" />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-relaxed pt-0.5">
        {locked ? (
          <span className="italic">Bloqueado por Prueba Gratuita</span>
        ) : isSpecial && badge ? (
          <>
            <strong className="text-ink font-semibold">{badge}: </strong>
            {topic.title}
          </>
        ) : (
          topic.title
        )}
      </span>
      {!locked && badge && !isSpecial && (
        <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-mute">
          {badge}
        </span>
      )}
    </li>
  );
}

function ModuleCard({
  module,
  index,
  isFreeTrial,
  isPowerBiTrial,
  deferTopics,
  onExpandAll,
}: {
  module: SyllabusModule;
  index: number;
  isFreeTrial?: boolean;
  isPowerBiTrial?: boolean;
  deferTopics?: boolean;
  onExpandAll?: () => void;
}) {
  const Icon = module.icon ? ICON_MAP[module.icon] : null;
  const topics = module.topics.map(normalizeTopic);
  const hours = module.hours;
  const isIa = module.highlight || module.icon === "star" || module.icon === "bot";

  if (deferTopics && index > 0) {
    return (
      <div className="group/modulo relative overflow-hidden rounded-[22px] border border-line bg-paper">
        <button
          type="button"
          onClick={onExpandAll}
          className="flex w-full cursor-pointer items-center gap-3 p-4 text-left transition-colors hover:bg-wash/50 sm:gap-4 sm:p-5 lg:px-6"
        >
          <div className="relative shrink-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-wash text-sm font-bold text-ink sm:h-12 sm:w-12">
              {Icon ? <Icon className="h-5 w-5" /> : index + 1}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold leading-snug text-ink sm:text-base">
                {module.title}
              </h4>
              {isIa && (
                <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-mute">
                  IA
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-medium text-mute sm:text-xs">
              {hours != null && hours > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {hours} h
                </span>
              )}
              {module.subtitle && (
                <span>
                  {hours != null && hours > 0
                    ? module.subtitle
                        .replace(/^\d+\s*Horas?\s*•\s*/i, "")
                        .replace(/^\d+h\s*·\s*/i, "")
                    : module.subtitle}
                </span>
              )}
              <span className="text-faint">· {topics.length} temas</span>
            </div>
          </div>
          <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-mute" />
        </button>
      </div>
    );
  }

  // Acordeón: el primer módulo abre solo y el resto se despliega al tocarlo.
  return (
    <details
      open={index === 0}
      className="group/modulo relative overflow-hidden rounded-[22px] border border-line bg-paper"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 text-left sm:gap-4 sm:p-5 lg:px-6 [&::-webkit-details-marker]:hidden">
        <div className="relative shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-wash text-sm font-bold text-ink sm:h-12 sm:w-12">
            {Icon ? <Icon className="h-5 w-5" /> : index + 1}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold leading-snug text-ink sm:text-base">
              {module.title}
            </h4>
            {isIa && (
              <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-mute">
                IA
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-medium text-mute sm:text-xs">
            {hours != null && hours > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {hours} h
              </span>
            )}
            {module.subtitle && (
              <span>
                {hours != null && hours > 0
                  ? module.subtitle
                      .replace(/^\d+\s*Horas?\s*•\s*/i, "")
                      .replace(/^\d+h\s*·\s*/i, "")
                  : module.subtitle}
              </span>
            )}
            <span className="text-faint">· {topics.length} temas</span>
          </div>
        </div>
        <ChevronDown
          aria-hidden
          className="h-5 w-5 shrink-0 text-mute transition-transform duration-200 group-open/modulo:rotate-180"
        />
      </summary>

      <ul className="space-y-2.5 border-t border-line px-4 pb-5 pt-4 sm:px-6 sm:pb-6">
        {topics.map((topic, ti) => {
          const locked = isFreeTrial && isPowerBiTrial && (index > 0 || ti > 1);
          return (
            <TopicRow
              key={`${module.id}-${ti}`}
              topic={topic}
              locked={locked}
            />
          );
        })}
      </ul>
    </details>
  );
}

function ContextCards({
  audience,
  audienceNote,
  benefits,
  accent,
}: {
  audience?: string;
  audienceNote?: string;
  benefits?: BenefitItem[];
  accent: string;
}) {
  if (!audience && (!benefits || benefits.length === 0)) return null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-5 md:gap-5">
      {audience && (
        <div className="relative overflow-hidden rounded-[22px] border border-line bg-paper p-5 sm:p-7 md:col-span-2">
          <div
            className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full blur-2xl"
            style={{ background: hexToRgba(accent, 0.12) }}
          />
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-ink sm:text-lg">
            <Target className="h-5 w-5 shrink-0" style={{ color: accent }} />
            Dirigido a
          </h3>
          <p className="relative z-10 text-sm leading-relaxed text-mute">{audience}</p>
          {audienceNote && (
            <div
              className="relative z-10 mt-5 rounded-xl border p-3.5 text-xs font-medium leading-relaxed sm:text-sm"
              style={{
                background: hexToRgba(accent, 0.06),
                borderColor: hexToRgba(accent, 0.15),
                color: "#0F172A",
              }}
            >
              {audienceNote}
            </div>
          )}
        </div>
      )}

      {benefits && benefits.length > 0 && (
        <div
          className={cn(
            "rounded-2xl border p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] sm:rounded-[1.75rem] sm:p-7",
            audience ? "md:col-span-3" : "md:col-span-5"
          )}
          style={{
            background: `linear-gradient(145deg, ${hexToRgba(accent, 0.06)} 0%, #FFFFFF 60%)`,
            borderColor: hexToRgba(accent, 0.18),
          }}
        >
          <h3 className="mb-4 flex items-center gap-2 text-base font-bold sm:mb-5 sm:text-lg" style={{ color: accent }}>
            <Trophy className="h-5 w-5 shrink-0" />
            Beneficios principales
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
            {benefits.map((b, i) => {
              const { title, description } = benefitParts(b);
              return (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                    style={{ background: hexToRgba(accent, 0.12), color: accent }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-snug pt-0.5">
                    {description ? (
                      <>
                        <strong className="block text-slate-900">{title}</strong>
                        <span className="text-xs text-slate-500 sm:text-[13px]">{description}</span>
                      </>
                    ) : (
                      title
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function TemarioSection({
  directAccess = false,
  course,
  syllabus,
  selectedLevel,
  isFreeTrial,
  embedded,
  levelOverride,
}: {
  /** Cada módulo se despliega al primer toque, sin el paso de cargar todos los temas. */
  directAccess?: boolean;
  course: Course;
  syllabus: CourseSyllabusData;
  selectedLevel: number;
  isFreeTrial?: boolean;
  embedded?: boolean;
  levelOverride?: SyllabusLevelContent;
}) {
  const [expanded, setExpanded] = useState(false);
  const showAllModules = directAccess || expanded;
  const level = useMemo(() => {
    if (levelOverride) return levelOverride;
    const idx = Math.min(Math.max(selectedLevel, 0), syllabus.levels.length - 1);
    return syllabus.levels[idx] ?? syllabus.levels[0];
  }, [syllabus, selectedLevel, levelOverride]);

  const accent = "#171716";
  const hours = levelHours(level) || course.levels?.[selectedLevel]?.durationHours || course.durationHours;
  const modules = level.modules;
  const pais = usePaisRuta();
  const localizedCoursePath = rutaLocal(pais, `/cursos/${course.slug}`);

  const benefits = level.benefits || syllabus.benefits;

  return (
    <section id="temario" className="border-t border-line bg-canvas py-16 lg:py-24">
      <div className={embedded ? undefined : "mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8"}>
        <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Temario</h2>
        <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-mute">
          {hours} horas · {modules.length} módulos · certificado al completar.
        </p>

        <div className={embedded ? "mt-12 space-y-10" : "mt-12 max-w-[860px] space-y-10"}>
            <ContextCards benefits={benefits} accent={accent} />

            {/* Journey */}
            <div>
              <h3 className="mb-4 text-xl font-bold tracking-tight text-ink">Módulos y temas</h3>

              <div key={level.id} className="relative space-y-3">
                {/* Vertical rail */}
                <div
                  className="absolute bottom-6 left-[1.85rem] top-6 w-0.5 sm:left-[2.1rem]"
                  style={{
                    background: `linear-gradient(180deg, ${hexToRgba(accent, 0.35)} 0%, ${hexToRgba(accent, 0.08)} 100%)`,
                  }}
                />
                <div className="relative z-10 space-y-3">
                  {modules.map((mod, idx) => (
                    <ModuleCard
                      key={mod.id}
                      module={mod}
                      index={idx}
                      isFreeTrial={isFreeTrial}
                      isPowerBiTrial={course.slug === "power-bi"}
                      deferTopics={!showAllModules}
                      onExpandAll={() => setExpanded(true)}
                    />
                  ))}
                </div>
              </div>

              {!showAllModules && modules.length > 1 ? (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-strong bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-wash"
                  >
                    Ver temario completo ({modules.length} módulos)
                  </button>
                </div>
              ) : null}
            </div>

            <div
              data-testid="temario-bottom-cta"
              className={`rounded-[22px] border border-line bg-paper p-5 sm:p-6 ${embedded ? "max-lg:hidden" : ""}`}
            >
              <p className="text-base font-bold tracking-tight text-ink sm:text-lg">
                ¿Tienes dudas sobre el temario de {course.title}?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-mute">
                Revisa las próximas fechas, el horario de tu país y el PDF con temario y precios, o escríbenos por WhatsApp.
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <a
                  href="#inscripcion"
                  onClick={() =>
                    trackCtaClick("Ver fechas y precio", "course_detail_temario_bottom", {
                      course_slug: course.slug,
                    })
                  }
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-canvas no-underline transition-transform active:scale-[0.98]"
                >
                  Ver fechas y precio
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <WhatsAppCta
                  page={localizedCoursePath}
                  intent="curso"
                  course={`${course.title} (${localizedCoursePath})`}
                  courseSlug={course.slug}
                  country={pais}
                  ctaPosition="ficha_temario_final"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong bg-canvas px-5 text-sm font-semibold text-ink no-underline hover:bg-wash"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Hablar por WhatsApp
                </WhatsAppCta>
              </div>
            </div>
        </div>
      </div>
    </section>
  );
}
