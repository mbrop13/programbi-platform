"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Download, Eye, MessageCircle } from "lucide-react";

import { BROCHURE_COMPANY_LOGOS } from "@/lib/brochure/brochure-assets";
import type {
  BrochureProfesor,
  CourseBrochureData,
} from "@/lib/brochure/brochure-data";
import {
  describeCourseLevels,
  formatSyllabusGroupHeader,
} from "@/lib/brochure/brochure-pages";
import {
  FONT_CERT,
  FONT_MONO,
  FONT_SANS,
  T,
  accentInk,
  accentOf,
  accentOnDark,
  contrastOn,
} from "@/lib/brochure/brochure-theme";
import { CrispCheckIcon } from "@/components/brochure/BrochurePrimitives";

export type BrochureMobileReaderProps = {
  data: CourseBrochureData;
  totalPages: number;
  generando: boolean;
  avance: { current: number; total: number } | null;
  onDownloadPdf: () => void;
  onPreviewA4: () => void;
};

type MarketHour = {
  pais: string;
  hora: string;
  zone: string;
};

const TZ_BADGES: Record<string, string> = {
  Chile: "UTC-3 / CLT",
  Argentina: "UTC-3 / ART",
  Uruguay: "UTC-3 / UYT",
  Perú: "UTC-5 / PET",
  Colombia: "UTC-5 / COT",
  México: "UTC-6 / CST",
  Ecuador: "UTC-5 / ECT",
  Bolivia: "UTC-4 / BOT",
  Paraguay: "UTC-3 / PYT",
  España: "UTC+1 / CET",
};

const DEFAULT_INCLUDED_ITEMS = [
  {
    code: "01",
    title: "Clases 100% en vivo por Zoom",
    desc: "Sesiones interactivas en tiempo real para resolver dudas directamente con el docente.",
  },
  {
    code: "02",
    title: "Campus virtual con clases y material",
    desc: "Campus virtual con las clases y material usado para que puedas practicar durante el curso.",
  },
  {
    code: "03",
    title: "Datasets y plantillas descargables",
    desc: "Bases de datos reales, notebooks, consultas y modelos listos para tu portafolio.",
  },
  {
    code: "04",
    title: "Acompañamiento directo de profesores",
    desc: "Revisión práctica de entregables y guía metodológica durante todo el curso.",
  },
  {
    code: "05",
    title: "Certificado digital verificable",
    desc: "Diploma oficial de ProgramBI con código único de validación y enlace para LinkedIn.",
  },
  {
    code: "06",
    title: "Casos de negocio por industria",
    desc: "Ejercicios basados en banca, minería, retail, finanzas y control de gestión.",
  },
];

const QUICK_NAV = [
  { href: "#movil-resumen", label: "Resumen" },
  { href: "#movil-inversion", label: "Inversión" },
  { href: "#movil-fechas", label: "Fechas" },
  { href: "#movil-proyectos", label: "Proyectos" },
  { href: "#movil-docentes", label: "Docentes" },
  { href: "#movil-temario", label: "Temario" },
] as const;

function parseEquivalencias(data: CourseBrochureData): MarketHour[] {
  const raw = data.equivalencias?.cadena || data.equivalencias?.cadenaMercados || "";
  const parsed: MarketHour[] = [];
  for (const part of raw.split("=")) {
    const clean = part.trim();
    const match = clean.match(/^(\d{1,2}:\d{2})\s+en\s+(.+)$/i);
    if (match) {
      const pais = match[2].trim();
      parsed.push({
        hora: match[1].trim(),
        pais,
        zone: TZ_BADGES[pais] || "Hora local",
      });
    }
  }
  if (parsed.length > 0) return parsed.slice(0, 6);

  const fallbackInicio = data.equivalencias?.inicio || "19:30";
  return [
    { pais: data.paisNombre, hora: fallbackInicio, zone: data.zonaHoraria || "Hora local" },
  ];
}

function cleanHora(horario: string): string {
  return horario.split("·")[0]?.trim() || horario;
}

function stripLeadingModulePrefix(title: string): string {
  return title.replace(/^M[óo]dulo\s+\d+\s*[.:—-]\s*/i, "").trim() || title;
}

function cleanFacultyBio(prof: BrochureProfesor): string {
  if (prof.founderBio) {
    const raw = prof.founderBio.replace(/\s+/g, " ").trim();
    if (raw.length <= 420) return raw;
    const sentences = raw.match(/[^.!?]+[.!?]+/g) ?? [raw];
    let out = "";
    for (const s of sentences) {
      const candidate = out ? `${out} ${s.trim()}` : s.trim();
      if (candidate.length > 420 && out.length > 160) break;
      out = candidate;
    }
    if (out && out.length <= 430) return out;
    const sliced = raw.slice(0, 400);
    const lastSpace = sliced.lastIndexOf(" ");
    return `${(lastSpace > 180 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\s]+$/, "")}.`;
  }

  const extras = [
    ...(prof.founderAcademics ?? []),
    ...(prof.founderCareer ?? []),
    ...(prof.credentials ?? []),
  ]
    .map((s) => s.trim())
    .filter(
      (s) =>
        s.length > 0 &&
        s.toLowerCase() !== prof.title.trim().toLowerCase() &&
        !s.toLowerCase().includes(prof.title.trim().toLowerCase())
    );
  const unique: string[] = [];
  for (const item of extras) {
    if (!unique.some((u) => u.toLowerCase() === item.toLowerCase())) {
      unique.push(item);
    }
  }
  return unique.join(" · ");
}

function cleanCredentialLine(prof: BrochureProfesor): string {
  const parts = [
    prof.title,
    ...(prof.founderBio ? (prof.founderAcademics ?? []).slice(0, 1) : []),
    ...(prof.founderBio ? (prof.founderCareer ?? []).slice(0, 1) : []),
  ]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);

  const unique: string[] = [];
  for (const part of parts) {
    if (
      !unique.some(
        (u) =>
          u.toLowerCase().includes(part.toLowerCase()) ||
          part.toLowerCase().includes(u.toLowerCase())
      )
    ) {
      unique.push(part);
    }
    if (unique.length >= 2) break;
  }
  return unique.join(" · ");
}

function SectionHeading({
  kicker,
  title,
  subtitle,
  accentText,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  accentText: string;
}) {
  return (
    <div
      style={{
        paddingBottom: 12,
        borderBottom: `1px solid ${T.obsidian}`,
        marginBottom: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span
          aria-hidden="true"
          style={{
            width: 14,
            height: 2,
            background: accentText,
            display: "inline-block",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.13em",
            textTransform: "uppercase",
            color: accentText,
          }}
        >
          {kicker}
        </span>
      </div>
      <h2
        style={{
          margin: 0,
          fontSize: "clamp(1.35rem, 4.5vw, 1.75rem)",
          lineHeight: 1.15,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: T.ink,
        }}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 14,
            lineHeight: 1.48,
            color: T.inkSoft,
          }}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Lector editorial responsivo para teléfonos y tablets (< 1024 px).
 *
 * Presenta el contenido completo del brochure (resumen, inversión en moneda
 * local, calendario y husos horarios, proyectos, certificado, docentes y
 * temario interactivo módulo a módulo) con la estética Paper & Ink Atelier,
 * sin depender de hojas A4 escaladas.
 */
export default function BrochureMobileReader({
  data,
  totalPages,
  generando,
  avance,
  onDownloadPdf,
  onPreviewA4,
}: BrochureMobileReaderProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);
  const darkAccent = accentOnDark(data.accentColor);
  const levelInfo = useMemo(() => describeCourseLevels(data), [data]);

  const hasDiscount =
    typeof data.descuentoPct === "number" &&
    data.descuentoPct > 0 &&
    Boolean(data.precioListaFormateado) &&
    data.precioListaFormateado !== data.precioFormateado;
  const cuotasText = data.cuotaTexto || `${data.etiquetaCuotas} disponibles`;
  const paymentMethods = (
    data.mediosPago?.length
      ? data.mediosPago
      : ["Tarjeta de crédito o débito", "Transferencia bancaria", "Factura a empresa"]
  ).slice(0, 6);

  const schedules = (data.schedules ?? []).slice(0, 5);
  const marketHours = useMemo(() => parseEquivalencias(data), [data]);
  const baseRange = data.equivalencias
    ? `${data.equivalencias.inicio} a ${data.equivalencias.fin}`
    : cleanHora(schedules[0]?.horario || "19:30 a 21:30");

  const learnItems = (data.whatYouLearn ?? []).slice(0, 4);
  const stackItems = (data.techStack ?? []).slice(0, 6);
  const pillars = (data.methodologyPillars ?? []).slice(0, 4);
  const gallery = (data.galleryImages ?? []).slice(0, 4);
  const profesores = (data.profesores ?? []).slice(0, 3);
  const companyLogos = (
    data.companyLogos?.length ? data.companyLogos : BROCHURE_COMPANY_LOGOS
  ).slice(0, 12);

  const numberedLevels = useMemo(() => {
    let counter = 0;
    return (data.temario ?? []).map((nivel, levelIdx) => ({
      levelIdx,
      label: nivel.label,
      modules: (nivel.modules ?? []).map((mod) => {
        counter += 1;
        return { ...mod, moduleNumber: counter };
      }),
    }));
  }, [data.temario]);

  const [selectedLevel, setSelectedLevel] = useState<"all" | number>("all");
  const [openModules, setOpenModules] = useState<number[]>([1, 2]);

  const visibleLevels = useMemo(
    () =>
      selectedLevel === "all"
        ? numberedLevels
        : numberedLevels.filter((lvl) => lvl.levelIdx === selectedLevel),
    [numberedLevels, selectedLevel]
  );

  const visibleModuleNumbers = useMemo(
    () => visibleLevels.flatMap((lvl) => lvl.modules.map((m) => m.moduleNumber)),
    [visibleLevels]
  );

  const allVisibleOpen =
    visibleModuleNumbers.length > 0 &&
    visibleModuleNumbers.every((num) => openModules.includes(num));

  const toggleModule = (moduleNumber: number) => {
    setOpenModules((prev) =>
      prev.includes(moduleNumber)
        ? prev.filter((n) => n !== moduleNumber)
        : [...prev, moduleNumber]
    );
  };

  const toggleAllVisible = () => {
    if (allVisibleOpen) {
      setOpenModules((prev) => prev.filter((n) => !visibleModuleNumbers.includes(n)));
    } else {
      setOpenModules((prev) => [...new Set([...prev, ...visibleModuleNumbers])]);
    }
  };

  const heroSrc = data.imageUrl || "/images/courses/power-bi.webp";

  const metrics = [
    {
      value: `${data.hours}`,
      unit: "HORAS",
      note: levelInfo.coverHoursNote,
    },
    {
      value: `${data.modulesCount}`,
      unit: data.modulesCount === 1 ? "MÓDULO" : "MÓDULOS",
      note: levelInfo.coverModulesNote,
    },
    {
      value: `${data.levelsCount}`,
      unit: levelInfo.coverKpiUnit,
      note: levelInfo.coverKpiNote,
    },
    {
      value: "Digital",
      unit: "CERTIFICADO",
      note: "Código verificable",
    },
  ];

  return (
    <div
      className="brochure-mobile-reader brochure-no-print w-full max-w-[720px] mx-auto"
      style={{
        fontFamily: FONT_SANS,
        color: T.ink,
      }}
    >
      {/* Navegación rápida por secciones (scroll horizontal, no fija) */}
      <nav
        aria-label="Secciones del brochure"
        className="scrollbar-hide -mx-1 mb-4 flex items-center gap-2 overflow-x-auto px-1 pb-1"
      >
        {QUICK_NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="brochure-mobile-pill inline-flex shrink-0 items-center justify-center rounded-md px-3.5 text-[13px] font-semibold no-underline"
            style={{
              minHeight: 44,
              background: T.paper,
              color: T.ink,
              border: `1px solid ${T.lineStrong}`,
              fontFamily: FONT_SANS,
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Dossier Paper & Ink */}
      <div
        className="overflow-hidden rounded-lg"
        style={{
          background: T.paper,
          border: `1px solid ${T.lineStrong}`,
          boxShadow: "0 1px 2px rgba(23,23,22,.05), 0 14px 34px rgba(23,23,22,.07)",
        }}
      >
        {/* Filete superior de identidad */}
        <div
          aria-hidden="true"
          style={{
            height: 3,
            width: "100%",
            background: T.obsidian,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 96,
              background: accent,
            }}
          />
        </div>

        <div className="flex flex-col gap-10 p-4 sm:p-6">
          {/* ── 1. Portada y Resumen ─────────────────────────────────────── */}
          <section id="movil-resumen" aria-label="Resumen del programa">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3" style={{ borderBottom: `1px solid ${T.line}` }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.11em",
                  textTransform: "uppercase",
                  color: accentText,
                }}
              >
                Temario oficial · Edición {data.paisNombre}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 11,
                  fontWeight: 600,
                  color: T.mute,
                  textTransform: "uppercase",
                }}
              >
                {totalPages} págs. A4 · {data.actualizado}
              </span>
            </div>

            <h1
              style={{
                margin: "14px 0 0",
                fontSize: "clamp(1.625rem, 6.2vw, 2.25rem)",
                lineHeight: 1.08,
                fontWeight: 700,
                letterSpacing: "-0.028em",
                color: T.ink,
              }}
            >
              {data.title}
            </h1>

            <p
              style={{
                margin: "10px 0 0",
                fontSize: 15,
                lineHeight: 1.52,
                color: T.inkSoft,
              }}
            >
              {data.shortDescription || data.description}
            </p>

            {/* Imagen hero + banda técnica */}
            <div
              className="mt-4 overflow-hidden rounded-md"
              style={{
                border: `1px solid ${T.lineStrong}`,
                background: T.obsidian,
              }}
            >
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ background: T.obsidian }}>
                <img
                  src={heroSrc}
                  alt={data.title}
                  width={794}
                  height={496}
                  fetchPriority="high"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                  }}
                />
              </div>

              <div
                className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  background: T.obsidian,
                  color: "#FFFFFF",
                  borderTop: `2px solid ${accent}`,
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 99,
                      background: darkAccent,
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: "#FFFFFF",
                    }}
                  >
                    {data.modality || "Clases 100% en vivo por Zoom"}
                  </span>
                </div>

                {stackItems.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {stackItems.map((tech) => (
                      <span
                        key={tech}
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 500,
                          color: "#E7E5DE",
                          background: "rgba(255,255,255,0.09)",
                          border: "1px solid rgba(255,255,255,0.16)",
                          borderRadius: 3,
                          padding: "2px 7px",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Tira arquitectónica de KPIs: 2x2 móvil, 4 cols tablet */}
            <div
              className="mt-4 grid grid-cols-2 sm:grid-cols-4"
              style={{
                borderTop: `1px solid ${T.obsidian}`,
                borderLeft: `1px solid ${T.line}`,
                background: T.paperWarm,
              }}
            >
              {metrics.map((m) => (
                <div
                  key={m.unit}
                  style={{
                    padding: "12px 12px",
                    borderRight: `1px solid ${T.line}`,
                    borderBottom: `1px solid ${T.line}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.09em",
                      color: accentText,
                      marginBottom: 4,
                    }}
                  >
                    {m.unit}
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      lineHeight: 1.08,
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      color: T.ink,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {m.value}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: T.mute,
                      marginTop: 3,
                    }}
                  >
                    {m.note}
                  </div>
                </div>
              ))}
            </div>

            {/* Franja aclaratoria de estructura por niveles */}
            <div
              className="flex flex-col gap-1.5 px-3.5 py-3 sm:flex-row sm:items-center sm:gap-3"
              style={{
                background: T.paper,
                borderBottom: `1px solid ${T.line}`,
              }}
            >
              <span
                className="self-start sm:self-auto"
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#FFFFFF",
                  background: T.obsidian,
                  padding: "3px 9px",
                  borderRadius: 4,
                  flexShrink: 0,
                }}
              >
                {levelInfo.coverBannerTitle}
              </span>
              <span
                style={{
                  fontSize: 13,
                  lineHeight: 1.45,
                  color: T.inkSoft,
                  fontWeight: 500,
                }}
              >
                {levelInfo.coverBannerDetail}
              </span>
            </div>

            {/* Lo que vas a dominar */}
            {learnItems.length > 0 ? (
              <div className="mt-5">
                <div className="mb-2.5 flex items-center gap-3">
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.11em",
                      textTransform: "uppercase",
                      color: T.mute,
                    }}
                  >
                    Lo que vas a dominar
                  </span>
                  <span aria-hidden="true" style={{ flex: 1, height: 1, background: T.line }} />
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-x-6">
                  {learnItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 pb-2.5"
                      style={{ borderBottom: `1px solid ${T.line}` }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 700,
                          color: accentText,
                          paddingTop: 3,
                          flexShrink: 0,
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          lineHeight: 1.45,
                          color: T.ink,
                          fontWeight: 500,
                        }}
                      >
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* ── 2. Inversión y Formas de Pago ────────────────────────────── */}
          <section id="movil-inversion" aria-label="Precio y formas de pago">
            <SectionHeading
              kicker={`01 · Inversión · Edición ${data.paisNombre}`}
              title="Precio y formas de pago"
              subtitle={`Arancel oficial vigente en ${data.paisNombre} (${data.moneda}).`}
              accentText={accentText}
            />

            {/* Placa obsidiana + financiamiento */}
            <div
              className="grid grid-cols-1 overflow-hidden rounded-md sm:grid-cols-2"
              style={{ border: `1px solid ${T.obsidian}` }}
            >
              <div
                style={{
                  background: T.obsidian,
                  color: "#FFFFFF",
                  padding: "20px 18px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  borderTop: `3px solid ${accent}`,
                }}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: darkAccent,
                      }}
                    >
                      {levelInfo.priceKicker}
                    </span>
                    {hasDiscount ? (
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 700,
                          color: contrastOn(darkAccent),
                          background: darkAccent,
                          padding: "2px 8px",
                          borderRadius: 3,
                          flexShrink: 0,
                        }}
                      >
                        -{data.descuentoPct}% OFF
                      </span>
                    ) : null}
                  </div>

                  {hasDiscount ? (
                    <div
                      style={{
                        fontSize: 14,
                        color: "#C8C6BE",
                        textDecoration: "line-through",
                        marginBottom: 4,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      Antes {data.precioListaFormateado}
                    </div>
                  ) : null}

                  <div
                    style={{
                      fontSize: "clamp(2.25rem, 9vw, 2.75rem)",
                      lineHeight: 1.02,
                      fontWeight: 700,
                      letterSpacing: "-0.03em",
                      color: "#FFFFFF",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {data.precioFormateado}
                  </div>

                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: 13.5,
                      lineHeight: 1.45,
                      fontWeight: 500,
                      color: "#F0EFE9",
                    }}
                  >
                    {levelInfo.priceScopeNote}
                  </p>

                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12.5,
                      lineHeight: 1.42,
                      color: "#C8C6BE",
                    }}
                  >
                    {data.notaPago ||
                      "Matrícula única, sin costos ocultos ni cobros recurrentes."}
                  </p>
                </div>

                <div
                  className="mt-4 flex items-center justify-between gap-2 pt-3"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.14)" }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      color: "#C8C6BE",
                    }}
                  >
                    {data.cuotas > 0 ? "PAGA EN CUOTAS" : "FORMA DE PAGO"}
                  </span>
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: darkAccent,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {data.etiquetaCuotas}
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: T.paperWarm,
                  padding: "20px 18px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: accentText,
                      marginBottom: 6,
                    }}
                  >
                    {data.cuotas > 0 ? "Financiamiento directo" : "Pago"}
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      lineHeight: 1.3,
                      fontWeight: 700,
                      color: T.ink,
                      letterSpacing: "-0.015em",
                    }}
                  >
                    {cuotasText}
                  </div>
                  {data.notaCuotas ? (
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: 13,
                        lineHeight: 1.45,
                        color: T.mute,
                      }}
                    >
                      {data.notaCuotas}
                    </p>
                  ) : null}

                  <div
                    className="mt-4 pt-3.5"
                    style={{ borderTop: `1px solid ${T.line}` }}
                  >
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: T.mute,
                        marginBottom: 8,
                      }}
                    >
                      Medios de pago habilitados
                    </div>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                      {paymentMethods.map((method) => (
                        <li
                          key={method}
                          className="flex items-center gap-2"
                          style={{
                            fontSize: 14,
                            color: T.ink,
                            fontWeight: 500,
                          }}
                        >
                          <CrispCheckIcon color={T.ok} size={15} />
                          <span>{method}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Estructura de niveles */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-3">
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.11em",
                    textTransform: "uppercase",
                    color: T.mute,
                  }}
                >
                  {levelInfo.isTwoLevel
                    ? "Cómo funcionan los 2 niveles"
                    : "Estructura de nivel único"}
                </span>
                <span aria-hidden="true" style={{ flex: 1, height: 1, background: T.line }} />
              </div>

              <div
                className={`grid grid-cols-1 gap-3 ${
                  levelInfo.levelCards.length > 1 ? "sm:grid-cols-2" : ""
                }`}
              >
                {levelInfo.levelCards.map((card) => (
                  <div
                    key={card.code}
                    className="rounded-md p-3.5"
                    style={{
                      border: `1px solid ${T.lineStrong}`,
                      borderTop: `2.5px solid ${accent}`,
                      background: T.paperWarm,
                    }}
                  >
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 700,
                          color: accentText,
                        }}
                      >
                        {card.code} · {card.hoursText}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          color: T.mute,
                        }}
                      >
                        {card.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: T.ink,
                        marginBottom: 4,
                      }}
                    >
                      {card.name}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        lineHeight: 1.45,
                        color: T.inkSoft,
                      }}
                    >
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Qué incluye tu inscripción */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-3">
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.11em",
                    textTransform: "uppercase",
                    color: T.mute,
                  }}
                >
                  Qué incluye tu inscripción
                </span>
                <span aria-hidden="true" style={{ flex: 1, height: 1, background: T.line }} />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DEFAULT_INCLUDED_ITEMS.map((item) => (
                  <div
                    key={item.code}
                    className="rounded-md p-3.5"
                    style={{
                      border: `1px solid ${T.line}`,
                      background: T.paper,
                    }}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 700,
                          color: accentText,
                        }}
                      >
                        {item.code}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: T.ink,
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        lineHeight: 1.45,
                        color: T.inkSoft,
                      }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── 3. Fechas y Horarios ─────────────────────────────────────── */}
          <section id="movil-fechas" aria-label="Próximas fechas de inicio">
            <SectionHeading
              kicker="02 · Fechas y horarios"
              title="Próximas fechas de inicio"
              subtitle={`Horarios en hora de ${data.paisNombre} (${data.zonaHoraria || data.equivalencias?.offset || "hora local"}). La misma clase en vivo en cada país.`}
              accentText={accentText}
            />

            {schedules.length > 0 ? (
              <div
                className="overflow-hidden rounded-md"
                style={{ border: `1px solid ${T.obsidian}` }}
              >
                <div
                  style={{
                    padding: "10px 14px",
                    background: T.obsidian,
                    color: "#FFFFFF",
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Cohortes en vivo · Hora de {data.paisNombre}
                </div>

                <ul className="m-0 list-none divide-y p-0" style={{ borderColor: T.line }}>
                  {schedules.map((row, idx) => (
                    <li
                      key={row.id || `${row.fecha}-${idx}`}
                      className="flex flex-col gap-1.5 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      style={{
                        background: idx % 2 === 0 ? T.paper : T.paperWarm,
                        borderTop: idx > 0 ? `1px solid ${T.line}` : "none",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 15,
                            fontWeight: 700,
                            color: T.ink,
                          }}
                        >
                          {row.fecha}
                        </div>
                        <div
                          style={{
                            fontSize: 13.5,
                            color: T.inkSoft,
                            marginTop: 2,
                          }}
                        >
                          {row.dias} ·{" "}
                          <span
                            style={{
                              fontFamily: FONT_MONO,
                              fontWeight: 700,
                              color: T.ink,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {cleanHora(row.horario)}
                          </span>
                        </div>
                      </div>

                      <span
                        className="self-start sm:self-center"
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          fontWeight: 600,
                          color: accentText,
                          background: T.wash,
                          border: `1px solid ${T.lineStrong}`,
                          borderRadius: 4,
                          padding: "3px 9px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {row.nivel}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div
                className="rounded-md p-4"
                style={{
                  border: `1px solid ${T.lineStrong}`,
                  background: T.paperWarm,
                }}
              >
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: T.inkSoft }}>
                  Cupos abiertos para próximas cohortes e inscripciones corporativas. Escríbenos por WhatsApp y te confirmamos la fecha más cercana.
                </p>
                {data.whatsappUrl ? (
                  <a
                    href={data.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold no-underline"
                    style={{
                      minHeight: 44,
                      background: T.paper,
                      color: T.whatsappInk,
                      border: `1px solid ${T.whatsappInk}`,
                    }}
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Consultar próxima fecha
                  </a>
                ) : null}
              </div>
            )}

            {/* Tablero internacional de husos horarios */}
            <div
              className="mt-4 rounded-md p-4 sm:p-5"
              style={{
                background: T.obsidian,
                color: "#FFFFFF",
                borderTop: `3px solid ${accent}`,
              }}
            >
              <div
                className="pb-3"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.14)" }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: darkAccent,
                    marginBottom: 4,
                  }}
                >
                  Equivalencias horarias internacionales
                </div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#FFFFFF",
                  }}
                >
                  La misma clase en vivo en cada país
                </h3>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontFamily: FONT_MONO,
                    fontSize: 11.5,
                    color: "#C8C6BE",
                  }}
                >
                  Base {baseRange} · Hora de {data.paisNombre}
                </p>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 sm:grid-cols-3">
                {marketHours.map((eq) => (
                  <div
                    key={eq.pais}
                    className="flex items-center justify-between gap-2 rounded px-3 py-2.5"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.14)",
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="truncate"
                        style={{ fontSize: 13, fontWeight: 600, color: "#FFFFFF" }}
                      >
                        {eq.pais}
                      </div>
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 10.5,
                          color: "#C8C6BE",
                        }}
                      >
                        {eq.zone}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 16,
                        fontWeight: 700,
                        color: darkAccent,
                        fontVariantNumeric: "tabular-nums",
                        flexShrink: 0,
                      }}
                    >
                      {eq.hora}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dinámica de cursado */}
            <div
              className="mt-4 grid grid-cols-1 sm:grid-cols-3"
              style={{
                borderTop: `1px solid ${T.lineStrong}`,
                borderLeft: `1px solid ${T.line}`,
                background: T.paperWarm,
              }}
            >
              {[
                {
                  num: "01 · ZOOM",
                  title: "Sesiones interactivas",
                  body: "Compartes pantalla cuando lo necesites y resuelves casos reales junto al profesor.",
                },
                {
                  num: "02 · CAMPUS",
                  title: "Campus virtual y material",
                  body: "Campus virtual con las clases y material usado para que puedas practicar durante el curso.",
                },
                {
                  num: "03 · SOPORTE",
                  title: "Material y datasets",
                  body: "Recibes los archivos de trabajo antes de cada sesión y consultas directas entre clases.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  style={{
                    padding: "14px",
                    borderRight: `1px solid ${T.line}`,
                    borderBottom: `1px solid ${T.line}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 700,
                      color: accentText,
                      marginBottom: 4,
                    }}
                  >
                    {item.num}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: T.ink,
                      marginBottom: 4,
                    }}
                  >
                    {item.title}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13.5,
                      lineHeight: 1.45,
                      color: T.inkSoft,
                    }}
                  >
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── 4. Proyectos y Certificado ───────────────────────────────── */}
          <section id="movil-proyectos" aria-label="Proyectos reales y certificado">
            <SectionHeading
              kicker="03 · Metodología y resultados"
              title="Proyectos reales y certificado"
              subtitle="Cada sesión combina criterio profesional, práctica guiada sobre casos reales y un entregable verificable."
              accentText={accentText}
            />

            {pillars.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {pillars.map((pillar, idx) => (
                  <div
                    key={pillar.title}
                    style={{
                      borderTop: `2px solid ${T.obsidian}`,
                      paddingTop: 10,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 700,
                        color: accentText,
                        marginBottom: 3,
                      }}
                    >
                      0{idx + 1}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: T.ink,
                        marginBottom: 4,
                      }}
                    >
                      {pillar.title}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        lineHeight: 1.48,
                        color: T.inkSoft,
                      }}
                    >
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {gallery.length > 0 ? (
              <div className="mt-5">
                <div className="mb-2.5 flex items-center gap-3">
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.11em",
                      textTransform: "uppercase",
                      color: T.mute,
                    }}
                  >
                    Proyectos y entregables del programa
                  </span>
                  <span aria-hidden="true" style={{ flex: 1, height: 1, background: T.line }} />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {gallery.map((item, idx) => (
                    <figure
                      key={`${item.src}-${idx}`}
                      className="m-0 overflow-hidden rounded-md"
                      style={{
                        border: `1px solid ${T.lineStrong}`,
                        background: T.paperWarm,
                      }}
                    >
                      <div
                        className="flex items-center justify-between gap-2 px-3 py-1.5"
                        style={{ background: T.obsidian, color: "#E5E3DC" }}
                      >
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: 99,
                              background: accent,
                              display: "inline-block",
                            }}
                          />
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: 99,
                              background: "rgba(255,255,255,0.28)",
                              display: "inline-block",
                            }}
                          />
                        </div>
                        <span
                          className="truncate"
                          style={{
                            fontFamily: FONT_MONO,
                            fontSize: 11,
                            color: "#E5E3DC",
                          }}
                        >
                          {item.title}
                        </span>
                      </div>
                      <div className="aspect-[16/10] w-full overflow-hidden" style={{ background: T.paper }}>
                        <img
                          src={item.src}
                          alt={item.title}
                          width={640}
                          height={400}
                          loading="lazy"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "top center",
                            display: "block",
                          }}
                        />
                      </div>
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Maqueta de certificado */}
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-[1.15fr_0.85fr]">
              <div
                className="rounded-md p-2"
                style={{ background: T.certNavy }}
              >
                <div
                  className="flex h-full flex-col justify-between p-3.5"
                  style={{
                    background: "#FCFBF7",
                    border: `1.5px solid ${T.certGold}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 10.5,
                        fontWeight: 700,
                        letterSpacing: "0.12em",
                        color: T.certNavy,
                      }}
                    >
                      PROGRAMBI ACADEMY
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 10.5,
                        fontWeight: 600,
                        color: "#8A6A24",
                      }}
                    >
                      ID: PBI-VER-2026
                    </span>
                  </div>

                  <div className="py-3 text-center">
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 10.5,
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        color: T.certNavy,
                        marginBottom: 4,
                      }}
                    >
                      CERTIFICADO DE FINALIZACIÓN
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_CERT,
                        fontSize: 22,
                        lineHeight: 1.15,
                        color: T.obsidian,
                        marginBottom: 4,
                      }}
                    >
                      Nombre del Estudiante
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: T.inkSoft,
                        lineHeight: 1.4,
                      }}
                    >
                      Por aprobar satisfactoriamente el programa{" "}
                      <strong style={{ color: T.certNavy }}>{data.title}</strong> ({data.hours}h)
                    </div>
                  </div>

                  <div
                    className="flex items-end justify-between gap-2 pt-2"
                    style={{ borderTop: `1px solid ${T.line}` }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: FONT_CERT,
                          fontSize: 14,
                          color: T.certNavy,
                        }}
                      >
                        Manuel Oliva
                      </div>
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 10.5,
                          color: T.mute,
                        }}
                      >
                        Director · ProgramBI
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: T.certNavy,
                        border: `1px solid ${T.certGold}`,
                        padding: "2px 7px",
                        borderRadius: 3,
                      }}
                    >
                      VERIFICADO
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="flex flex-col justify-between rounded-md p-4"
                style={{
                  border: `1px solid ${T.line}`,
                  background: T.paperWarm,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: accentText,
                      marginBottom: 6,
                    }}
                  >
                    Acreditación oficial
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: T.ink,
                      lineHeight: 1.25,
                      marginBottom: 10,
                    }}
                  >
                    Listo para tu CV y LinkedIn
                  </div>
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {[
                      "Certificado digital verificable",
                      "Emitido por ProgramBI",
                      "Campus virtual con clases y material",
                    ].map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-center gap-2"
                        style={{ fontSize: 13.5, fontWeight: 500, color: T.ink }}
                      >
                        <CrispCheckIcon color={T.ok} size={15} />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p
                  className="mt-3 pt-2.5"
                  style={{
                    margin: "12px 0 0",
                    borderTop: `1px solid ${T.line}`,
                    fontSize: 12.5,
                    lineHeight: 1.45,
                    color: T.mute,
                  }}
                >
                  Incluye código único para validación directa por empleadores y áreas de selección.
                </p>
              </div>
            </div>
          </section>

          {/* ── 5. Equipo Docente y Empresas ─────────────────────────────── */}
          <section id="movil-docentes" aria-label="Equipo docente y empresas">
            <SectionHeading
              kicker="04 · Claustro docente"
              title="Aprende con quienes lideran proyectos de datos"
              subtitle="Profesores en ejercicio activo, con trayectoria comprobada en banca, minería, retail, finanzas y consultoría analítica."
              accentText={accentText}
            />

            <div className="flex flex-col gap-3">
              {profesores.map((prof, idx) => {
                const bio = cleanFacultyBio(prof);
                const cred = cleanCredentialLine(prof);
                const photoSrc = prof.imageUrl || "/images/logo.png";
                return (
                  <article
                    key={prof.name}
                    className="rounded-md p-3.5"
                    style={{
                      border: `1px solid ${T.line}`,
                      background: idx === 0 ? T.paperWarm : T.paper,
                    }}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className="shrink-0 overflow-hidden rounded"
                        style={{
                          width: 72,
                          height: 88,
                          border: `1px solid ${T.lineStrong}`,
                          background: T.wash,
                        }}
                      >
                        <img
                          src={photoSrc}
                          alt={prof.name}
                          width={72}
                          height={88}
                          loading="lazy"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "top center",
                            display: "block",
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            style={{
                              margin: 0,
                              fontSize: 16.5,
                              fontWeight: 700,
                              color: T.ink,
                            }}
                          >
                            {prof.name}
                          </h3>
                          <span
                            style={{
                              fontFamily: FONT_MONO,
                              fontSize: 10.5,
                              fontWeight: 600,
                              letterSpacing: "0.05em",
                              textTransform: "uppercase",
                              color: accentText,
                              background: T.wash,
                              border: `1px solid ${T.line}`,
                              borderRadius: 3,
                              padding: "1px 7px",
                            }}
                          >
                            {prof.role}
                          </span>
                        </div>

                        <div
                          className="mt-1"
                          style={{
                            fontFamily: FONT_MONO,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: T.mute,
                          }}
                        >
                          +{prof.yearsExperience} años · +{prof.studentCount.toLocaleString("es-CL")} alumnos
                        </div>

                        {cred ? (
                          <div
                            className="mt-1"
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: T.inkSoft,
                              lineHeight: 1.38,
                            }}
                          >
                            {cred}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {bio ? (
                      <p
                        className="mt-3"
                        style={{
                          margin: "10px 0 0",
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          color: T.inkSoft,
                        }}
                      >
                        {bio}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>

            {/* Empresas que capacitaron equipos */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-3">
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: T.mute,
                  }}
                >
                  Empresas que capacitaron con ProgramBI
                </span>
                <span aria-hidden="true" style={{ flex: 1, height: 1, background: T.line }} />
              </div>

              <div
                className="grid grid-cols-3 sm:grid-cols-4"
                style={{
                  borderTop: `1px solid ${T.obsidian}`,
                  borderLeft: `1px solid ${T.line}`,
                  background: T.paper,
                }}
              >
                {companyLogos.map((logo) => (
                  <div
                    key={logo.name}
                    className="flex h-12 items-center justify-center p-2"
                    style={{
                      borderRight: `1px solid ${T.line}`,
                      borderBottom: `1px solid ${T.line}`,
                      background: T.paperWarm,
                    }}
                  >
                    <img
                      src={logo.logoUrl}
                      alt={logo.name}
                      width={96}
                      height={24}
                      loading="lazy"
                      style={{
                        maxHeight: 22,
                        maxWidth: "100%",
                        width: "auto",
                        objectFit: "contain",
                        filter: "grayscale(100%) contrast(1.12)",
                        opacity: 0.85,
                        display: "block",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── 6. Temario Módulo a Módulo ──────────────────────────────── */}
          <section id="movil-temario" aria-label="Temario módulo a módulo">
            <SectionHeading
              kicker="05 · Programa académico"
              title="Temario módulo a módulo"
              subtitle={levelInfo.syllabusGuideBanner}
              accentText={accentText}
            />

            {/* Filtro por nivel (si hay más de 1 nivel/bloque) + botón Expandir/Contraer */}
            <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {numberedLevels.length > 1 ? (
                <div
                  role="tablist"
                  aria-label="Filtrar temario por nivel"
                  className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedLevel === "all"}
                    onClick={() => setSelectedLevel("all")}
                    className="brochure-mobile-tab shrink-0 rounded-md px-3.5 text-[13px] font-semibold"
                    style={{
                      minHeight: 44,
                      cursor: "pointer",
                      background: selectedLevel === "all" ? T.obsidian : T.paper,
                      color: selectedLevel === "all" ? "#FFFFFF" : T.ink,
                      border: `1px solid ${
                        selectedLevel === "all" ? T.obsidian : T.lineStrong
                      }`,
                    }}
                  >
                    Todos
                  </button>
                  {numberedLevels.map((lvl) => {
                    const active = selectedLevel === lvl.levelIdx;
                    return (
                      <button
                        key={lvl.label}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedLevel(lvl.levelIdx)}
                        className="brochure-mobile-tab shrink-0 rounded-md px-3.5 text-[13px] font-semibold"
                        style={{
                          minHeight: 44,
                          cursor: "pointer",
                          background: active ? T.obsidian : T.paper,
                          color: active ? "#FFFFFF" : T.ink,
                          border: `1px solid ${active ? T.obsidian : T.lineStrong}`,
                        }}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div />
              )}

              {visibleModuleNumbers.length > 0 ? (
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  className="brochure-secundario self-start rounded-md px-3.5 text-[13px] font-semibold sm:self-auto"
                  style={{
                    minHeight: 44,
                    cursor: "pointer",
                    background: T.paperWarm,
                    color: T.ink,
                    border: `1px solid ${T.lineStrong}`,
                  }}
                >
                  {allVisibleOpen ? "Contraer todo" : "Expandir todo"}
                </button>
              ) : null}
            </div>

            {visibleLevels.length > 0 ? (
              <div className="flex flex-col gap-5">
                {visibleLevels.map((lvl) => {
                  const groupHeader = formatSyllabusGroupHeader(data, lvl.label);
                  return (
                    <div key={lvl.label} className="flex flex-col gap-2.5">
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md px-3.5 py-2.5"
                        style={{
                          background: T.obsidian,
                          color: "#FFFFFF",
                          borderLeft: `4px solid ${accent}`,
                        }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#FFFFFF" }}>
                          {groupHeader.title}
                        </span>
                        <span
                          style={{
                            fontFamily: FONT_MONO,
                            fontSize: 11,
                            fontWeight: 600,
                            color: darkAccent,
                          }}
                        >
                          {groupHeader.badge}
                        </span>
                      </div>

                      {lvl.modules.map((mod) => {
                        const isOpen = openModules.includes(mod.moduleNumber);
                        const code = String(mod.moduleNumber).padStart(2, "0");
                        const cleanTitle = stripLeadingModulePrefix(mod.title);
                        const panelId = `movil-modulo-panel-${mod.moduleNumber}`;
                        const topics = mod.topics ?? [];

                        return (
                          <article
                            key={mod.moduleNumber}
                            className="overflow-hidden rounded-md"
                            style={{
                              border: `1px solid ${isOpen ? T.lineStrong : T.line}`,
                              background: T.paper,
                            }}
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => toggleModule(mod.moduleNumber)}
                              className="brochure-accordion-btn flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left"
                              style={{
                                minHeight: 52,
                                cursor: "pointer",
                                background: isOpen ? T.paperWarm : T.paper,
                                border: "none",
                              }}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                  <span
                                    style={{
                                      fontFamily: FONT_MONO,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      letterSpacing: "0.08em",
                                      color: accentText,
                                    }}
                                  >
                                    MÓDULO {code}
                                  </span>
                                  {mod.hours ? (
                                    <span
                                      style={{
                                        fontFamily: FONT_MONO,
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: T.ink,
                                        background: T.wash,
                                        border: `1px solid ${T.line}`,
                                        borderRadius: 4,
                                        padding: "1px 7px",
                                      }}
                                    >
                                      {mod.hours} h
                                    </span>
                                  ) : null}
                                  <span
                                    style={{
                                      fontFamily: FONT_MONO,
                                      fontSize: 11,
                                      color: T.mute,
                                    }}
                                  >
                                    {topics.length} {topics.length === 1 ? "tema" : "temas"}
                                  </span>
                                </div>
                                <div
                                  style={{
                                    fontSize: 15,
                                    lineHeight: 1.3,
                                    fontWeight: 700,
                                    color: T.ink,
                                  }}
                                >
                                  {cleanTitle}
                                </div>
                              </div>

                              <ChevronDown
                                size={18}
                                aria-hidden="true"
                                className="brochure-chevron shrink-0"
                                style={{
                                  color: T.inkSoft,
                                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                                  transition: "transform 160ms ease",
                                }}
                              />
                            </button>

                            {isOpen ? (
                              <div
                                id={panelId}
                                className="px-3.5 py-3"
                                style={{
                                  borderTop: `1px solid ${T.line}`,
                                  background: T.paper,
                                }}
                              >
                                {topics.length > 0 ? (
                                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                                    {topics.map((topic, tIdx) => (
                                      <li
                                        key={tIdx}
                                        className="flex items-start gap-2.5"
                                        style={{
                                          fontSize: 14,
                                          lineHeight: 1.48,
                                          color: T.inkSoft,
                                        }}
                                      >
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            width: 5,
                                            height: 5,
                                            marginTop: 8,
                                            borderRadius: 1,
                                            background: accentText,
                                            opacity: 0.78,
                                            flexShrink: 0,
                                          }}
                                        />
                                        <span>{topic}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p
                                    style={{
                                      margin: 0,
                                      fontSize: 13.5,
                                      color: T.mute,
                                    }}
                                  >
                                    Contenido práctico incluido en la sesión en vivo.
                                  </p>
                                )}
                              </div>
                            ) : null}
                          </article>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="rounded-md p-4"
                style={{ border: `1px solid ${T.line}`, background: T.paperWarm }}
              >
                <p style={{ margin: 0, fontSize: 14, color: T.inkSoft }}>
                  No encontramos módulos cargados para este filtro. Selecciona «Todos» para ver el programa completo.
                </p>
              </div>
            )}
          </section>

          {/* ── Cierre Ejecutivo & Descarga ──────────────────────────────── */}
          <section
            id="movil-cierre"
            aria-label="Inscripción y descarga de PDF"
            className="rounded-md p-4 sm:p-5"
            style={{
              background: T.obsidian,
              color: "#FFFFFF",
              borderTop: `3px solid ${accent}`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: darkAccent,
                marginBottom: 4,
              }}
            >
              Inscripción abierta · Edición {data.paisNombre}
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 700,
                color: "#FFFFFF",
                lineHeight: 1.2,
              }}
            >
              {/^curso\b/i.test(data.title)
                ? "¿Listo para comenzar este programa?"
                : `¿Listo para dominar ${data.title}?`}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: darkAccent,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {data.precioFormateado}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 11.5,
                  color: "#C8C6BE",
                }}
              >
                {data.moneda} · {levelInfo.closingScopeLabel} · {cuotasText}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={data.inscripcionUrl}
                className="brochure-cta inline-flex w-full items-center justify-center rounded-md px-4 text-[15px] font-bold no-underline"
                style={{
                  minHeight: 48,
                  background: darkAccent,
                  color: contrastOn(darkAccent),
                }}
              >
                Inscribirme ahora
              </a>

              {data.whatsappUrl ? (
                <a
                  href={data.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md px-4 text-[15px] font-semibold no-underline"
                  style={{
                    minHeight: 48,
                    background: "transparent",
                    color: "#FFFFFF",
                    border: "1px solid rgba(255,255,255,0.28)",
                  }}
                >
                  <MessageCircle size={17} aria-hidden="true" /> Hablar por WhatsApp
                </a>
              ) : null}

              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={generando}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md px-4 text-[15px] font-semibold"
                style={{
                  minHeight: 48,
                  cursor: generando ? "wait" : "pointer",
                  background: "rgba(255,255,255,0.08)",
                  color: "#FFFFFF",
                  border: "1px solid rgba(255,255,255,0.2)",
                  opacity: generando ? 0.72 : 1,
                }}
              >
                <Download size={16} aria-hidden="true" />
                {generando
                  ? avance && avance.total > 0
                    ? `Generando pág. ${avance.current}/${avance.total}…`
                    : "Generando PDF…"
                  : `Descargar PDF completo (${totalPages} págs. A4)`}
              </button>
            </div>
          </section>

          {/* Opción secundaria: vista A4 original */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onPreviewA4}
              className="brochure-secundario inline-flex items-center justify-center gap-2 rounded-md px-4 text-[13.5px] font-semibold"
              style={{
                minHeight: 44,
                cursor: "pointer",
                background: T.paperWarm,
                color: T.inkSoft,
                border: `1px solid ${T.lineStrong}`,
              }}
            >
              <Eye size={15} aria-hidden="true" /> Previsualizar hojas A4 originales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
