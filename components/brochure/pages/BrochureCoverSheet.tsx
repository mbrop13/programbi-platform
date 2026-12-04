import type { CourseBrochureData } from "@/lib/brochure/brochure-data";
import { BROCHURE_COMPANY_LOGOS } from "@/lib/brochure/brochure-assets";
import { describeCourseLevels } from "@/lib/brochure/brochure-pages";
import {
  FONT_MONO,
  FONT_SANS,
  T,
  accentInk,
  accentOf,
} from "@/lib/brochure/brochure-theme";
import { BrochureA4Sheet } from "@/components/brochure/BrochureA4Sheet";
import { SectionDividerLabel } from "@/components/brochure/BrochurePrimitives";

export type BrochureCoverSheetProps = {
  data: CourseBrochureData;
  pageNumber?: number;
  totalPages: number;
};

function computeTitleSize(title: string): number {
  const len = title.trim().length;
  if (len <= 16) return 52;
  if (len <= 28) return 42;
  if (len <= 44) return 34;
  return 28;
}

/**
 * Hoja 1 — Portada Editorial Suiza a sangre.
 * Tipografía monumental, fotografía a ancho completo sin bordes ni cajas,
 * línea de modalidad/stack, tira suiza de 4 métricas, matriz 2×2 y logos.
 */
export function BrochureCoverSheet({
  data,
  pageNumber = 1,
  totalPages,
}: BrochureCoverSheetProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);

  const logoSrc = data.brandLogoUrl || "/images/logo.png";
  const heroSrc = data.imageUrl || "/images/courses/power-bi.webp";
  const heroTitleSize = computeTitleSize(data.title);
  const levelInfo = describeCourseLevels(data);

  const learnItems = (data.whatYouLearn ?? []).slice(0, 4);
  const stackItems = (data.techStack ?? []).slice(0, 6);
  const companyLogos = (
    data.companyLogos?.length ? data.companyLogos : BROCHURE_COMPANY_LOGOS
  ).slice(0, 6);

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
    <BrochureA4Sheet
      pageNumber={pageNumber}
      totalPages={totalPages}
      data={data}
      isCover
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          padding: "24px 48px 18px",
          fontFamily: FONT_SANS,
          boxSizing: "border-box",
        }}
      >
        {/* Cabecera superior limpia sin pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 14,
            borderBottom: `1px solid ${T.rule}`,
          }}
        >
          <img
            src={logoSrc}
            alt="ProgramBI"
            crossOrigin="anonymous"
            style={{
              height: 28,
              width: "auto",
              display: "block",
              objectFit: "contain",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 11.5,
              color: T.mute,
            }}
          >
            <span style={{ fontWeight: 600, color: T.charcoal }}>
              Edición {data.paisNombre}
            </span>
            <span aria-hidden="true">·</span>
            <span>Actualizado {data.actualizado}</span>
          </div>
        </div>

        {/* Bloque tipográfico monumental */}
        <div style={{ paddingTop: 20, paddingBottom: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 28,
                height: 2.5,
                background: accent,
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 11.5,
                fontWeight: 600,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: accentText,
              }}
            >
              Temario oficial · {data.categoryLabel || "Programa en vivo"}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: heroTitleSize,
              lineHeight: 1.03,
              fontWeight: 700,
              letterSpacing: "-0.036em",
              color: T.charcoal,
            }}
          >
            {data.title}
          </h1>

          <p
            style={{
              margin: "12px 0 0",
              fontSize: 15,
              lineHeight: 1.48,
              color: T.inkSoft,
              maxWidth: 620,
            }}
          >
            {data.shortDescription || data.description}
          </p>
        </div>

        {/* Fotografía a sangre (ancho completo 794px, sin bordes ni cajas) */}
        <div
          style={{
            margin: "0 -48px",
            height: 292,
            overflow: "hidden",
            background: T.stone,
            flexShrink: 0,
          }}
        >
          <img
            src={heroSrc}
            alt={data.title}
            crossOrigin="anonymous"
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </div>

        {/* Línea editorial de modalidad y stack (sin chips oscuros) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: "9px 0",
            borderBottom: `1px solid ${T.rule}`,
            fontSize: 11.5,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              color: T.charcoal,
              whiteSpace: "nowrap",
            }}
          >
            {data.modality || "Clases 100% en vivo por Zoom"}
          </span>

          {stackItems.length > 0 ? (
            <span
              style={{
                color: T.mute,
                fontWeight: 500,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {stackItems.join(" · ")}
            </span>
          ) : null}
        </div>

        {/* Tira suiza de 4 métricas sin cajas */}
        <div
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            borderTop: `1.5px solid ${T.charcoal}`,
            borderBottom: `1px solid ${T.rule}`,
            padding: "11px 0",
            gap: 12,
          }}
        >
          {metrics.map((m) => (
            <div key={m.unit} style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: accentText,
                  marginBottom: 3,
                }}
              >
                {m.unit}
              </div>
              <div
                style={{
                  fontSize: 28,
                  lineHeight: 1.05,
                  fontWeight: 700,
                  letterSpacing: "-0.025em",
                  color: T.charcoal,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {m.value}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: T.mute,
                  marginTop: 3,
                }}
              >
                {m.note}
              </div>
            </div>
          ))}
        </div>

        {/* Línea aclaratoria de estructura por niveles */}
        <div
          style={{
            padding: "8px 0",
            borderBottom: `1px solid ${T.rule}`,
            fontSize: 11.8,
            lineHeight: 1.4,
            color: T.inkSoft,
          }}
        >
          <strong style={{ color: T.charcoal }}>{levelInfo.coverBannerTitle}: </strong>
          {levelInfo.coverBannerDetail}
        </div>

        {/* Matriz numerada 2x2: Lo que vas a dominar */}
        {learnItems.length > 0 ? (
          <div style={{ marginTop: 14 }}>
            <SectionDividerLabel
              label="Lo que vas a dominar"
              rightLabel="Enfoque 100% aplicado"
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px 26px",
              }}
            >
              {learnItems.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    paddingBottom: 6,
                    borderBottom: `1px solid ${T.rule}`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 700,
                      color: accentText,
                      paddingTop: 2,
                      flexShrink: 0,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    style={{
                      fontSize: 12.2,
                      lineHeight: 1.38,
                      color: T.charcoal,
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

        {/* Franja inferior aireada de respaldo corporativo */}
        <div style={{ marginTop: "auto", paddingTop: 12 }}>
          <SectionDividerLabel label="Equipos que se han capacitado con ProgramBI" />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              alignItems: "center",
              gap: 16,
              paddingTop: 2,
            }}
          >
            {companyLogos.map((logo) => (
              <div
                key={logo.name}
                style={{
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={logo.logoUrl}
                  alt={logo.name}
                  crossOrigin="anonymous"
                  style={{
                    maxHeight: 19,
                    maxWidth: "100%",
                    width: "auto",
                    objectFit: "contain",
                    filter: "grayscale(100%) contrast(1.15)",
                    opacity: 0.72,
                    display: "block",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrochureA4Sheet>
  );
}
