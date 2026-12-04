import type { CourseBrochureData } from "@/lib/brochure/brochure-data";
import { describeCourseLevels } from "@/lib/brochure/brochure-pages";
import {
  FONT_MONO,
  FONT_SANS,
  T,
  accentInk,
  accentOf,
} from "@/lib/brochure/brochure-theme";
import { BrochureA4Sheet } from "@/components/brochure/BrochureA4Sheet";
import {
  SectionDividerLabel,
  SheetTitleBlock,
} from "@/components/brochure/BrochurePrimitives";

export type BrochureScheduleSheetProps = {
  data: CourseBrochureData;
  pageNumber?: number;
  totalPages: number;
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

/**
 * Hoja 3 — Calendario Suizo y Husos Horarios Luminosos.
 * Tabla tipográfica abierta sin cabecera negra + tablero internacional sobre
 * piedra cálida (#F5F3EC) + logística académica de 3 columnas abiertas.
 */
export function BrochureScheduleSheet({
  data,
  pageNumber = 3,
  totalPages,
}: BrochureScheduleSheetProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);
  const levelInfo = describeCourseLevels(data);

  const schedules = (data.schedules ?? []).slice(0, 5);
  const marketHours = parseEquivalencias(data);
  const baseRange = data.equivalencias
    ? `${data.equivalencias.inicio} a ${data.equivalencias.fin}`
    : cleanHora(schedules[0]?.horario || "19:30 a 21:30");

  return (
    <BrochureA4Sheet
      pageNumber={pageNumber}
      totalPages={totalPages}
      data={data}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          fontFamily: FONT_SANS,
        }}
      >
        <SheetTitleBlock
          sectionNumber="02"
          kicker="Fechas y horarios"
          title="Próximas fechas de inicio"
          subtitle={`Horarios en hora de ${data.paisNombre} (${data.zonaHoraria || data.equivalencias?.offset || "hora local"}). ${
            levelInfo.isTwoLevel
              ? `Cada cohorte corresponde a un nivel (${levelInfo.levelsLabel}). `
              : ""
          }La misma clase en vivo en cada país.`}
          accentColor={data.accentColor}
          rightSlot={
            <div
              style={{
                textAlign: "right",
                fontSize: 11.5,
                color: T.mute,
              }}
            >
              <div style={{ fontWeight: 700, color: T.charcoal }}>
                {levelInfo.scheduleHoursTitle}
              </div>
              <div>{levelInfo.scheduleHoursSubtitle}</div>
            </div>
          }
        />

        {/* Tabla tipográfica abierta de cohortes */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.35fr 1.0fr 0.95fr 1.05fr",
              gap: 12,
              padding: "0 4px 9px",
              borderBottom: `1.5px solid ${T.charcoal}`,
              fontFamily: FONT_SANS,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: T.mute,
            }}
          >
            <span>Fecha de inicio</span>
            <span>Días de cursado</span>
            <span>Hora de {data.paisNombre}</span>
            <span style={{ textAlign: "right" }}>Nivel</span>
          </div>

          {schedules.length > 0 ? (
            schedules.map((row, idx) => (
              <div
                key={row.id || `${row.fecha}-${idx}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.35fr 1.0fr 0.95fr 1.05fr",
                  gap: 12,
                  alignItems: "center",
                  padding: "14px 4px",
                  borderBottom: `1px solid ${T.rule}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {idx === 0 ? (
                    <span
                      aria-hidden="true"
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 99,
                        background: accent,
                        border: accent === "#F2C811" ? `1px solid ${accentText}` : "none",
                        flexShrink: 0,
                      }}
                    />
                  ) : null}
                  <span
                    style={{
                      fontSize: 14.5,
                      fontWeight: 700,
                      color: T.charcoal,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {row.fecha}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12.5,
                    color: T.inkSoft,
                  }}
                >
                  {row.dias}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    fontWeight: 700,
                    color: T.charcoal,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {cleanHora(row.horario)}
                </span>
                <div style={{ textAlign: "right" }}>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 12,
                      fontWeight: 600,
                      color: accentText,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.nivel}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div
              style={{
                padding: "18px 4px",
                fontSize: 13,
                color: T.inkSoft,
                borderBottom: `1px solid ${T.rule}`,
              }}
            >
              Consulta por fechas de inicio corporativas o próximas cohortes abiertas.
            </div>
          )}
        </div>

        {/* Tablero de equivalencias internacionales luminoso sobre piedra cálida */}
        <div
          style={{
            background: T.stone,
            borderTop: `2.5px solid ${accent}`,
            borderBottom: `1px solid ${T.rule}`,
            padding: "20px 24px",
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
              paddingBottom: 12,
              borderBottom: `1px solid ${T.rule}`,
              marginBottom: 14,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: accentText,
                  marginBottom: 3,
                }}
              >
                Equivalencias horarias internacionales
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: T.charcoal,
                }}
              >
                La misma clase en vivo en cada país
              </h2>
            </div>

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 11,
                color: T.mute,
                textAlign: "right",
              }}
            >
              Base {baseRange} · Hora de {data.paisNombre}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "12px 24px",
            }}
          >
            {marketHours.map((eq) => (
              <div
                key={eq.pais}
                style={{
                  paddingBottom: 10,
                  borderBottom: `1px solid ${T.rule}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: T.charcoal,
                    }}
                  >
                    {eq.pais}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      color: T.mute,
                      marginTop: 1,
                    }}
                  >
                    {eq.zone}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 20,
                    fontWeight: 700,
                    color: accentText,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {eq.hora}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Logística académica abierta en 3 columnas */}
        <div style={{ marginTop: "auto" }}>
          <SectionDividerLabel label="Dinámica de cursado y soporte al estudiante" />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 20,
              borderTop: `1.5px solid ${T.charcoal}`,
              paddingTop: 14,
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
              <div key={item.num}>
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
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: T.charcoal,
                    marginBottom: 4,
                  }}
                >
                  {item.title}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    lineHeight: 1.45,
                    color: T.inkSoft,
                  }}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrochureA4Sheet>
  );
}
