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
  BrochureCtaLink,
  CrispCheckIcon,
  SectionDividerLabel,
  SheetTitleBlock,
} from "@/components/brochure/BrochurePrimitives";

export type BrochurePricingScheduleSheetProps = {
  data: CourseBrochureData;
  pageNumber?: number;
  totalPages: number;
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

/**
 * Hoja 2 — Prospecto Financiero Luminoso (Editorial Claro Suizo).
 * Spread principal sobre piedra cálida (#F5F3EC) sin cajas oscuras ni
 * recuadros redundantes; retícula abierta de niveles y beneficios.
 */
export function BrochurePricingScheduleSheet({
  data,
  pageNumber = 2,
  totalPages,
}: BrochurePricingScheduleSheetProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);
  const levelInfo = describeCourseLevels(data);

  const hasDiscount =
    typeof data.descuentoPct === "number" &&
    data.descuentoPct > 0 &&
    Boolean(data.precioListaFormateado) &&
    data.precioListaFormateado !== data.precioFormateado;

  const cuotasText =
    data.cuotaTexto || `${data.etiquetaCuotas} disponibles`;

  const paymentMethods = (
    data.mediosPago?.length
      ? data.mediosPago
      : ["Tarjeta de crédito o débito", "Transferencia bancaria", "Factura a empresa"]
  ).slice(0, 6);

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
          sectionNumber="01"
          kicker={`Inversión · Edición ${data.paisNombre}`}
          title="Precio y formas de pago"
          subtitle={`Arancel oficial vigente y condiciones de inscripción en ${data.paisNombre} (${data.moneda}).`}
          accentColor={data.accentColor}
        />

        {/* Spread financiero luminoso sobre piedra cálida con filete izquierdo */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.12fr 0.88fr",
            background: T.stone,
            borderLeft: `4px solid ${accent}`,
            borderTop: `1px solid ${T.rule}`,
            borderBottom: `1px solid ${T.rule}`,
            marginBottom: 20,
          }}
        >
          {/* Columna izquierda: cifra monumental sobre claro */}
          <div
            style={{
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 11.5,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: accentText,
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
                      color: accentText,
                    }}
                  >
                    Ahorras {data.descuentoPct}%
                  </span>
                ) : null}
              </div>

              {hasDiscount ? (
                <div
                  style={{
                    fontSize: 14,
                    color: T.mute,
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
                  fontSize: 52,
                  lineHeight: 0.98,
                  fontWeight: 700,
                  letterSpacing: "-0.035em",
                  color: T.charcoal,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {data.precioFormateado}
              </div>

              <p
                style={{
                  margin: "10px 0 0",
                  fontSize: 12.5,
                  lineHeight: 1.44,
                  fontWeight: 500,
                  color: T.charcoal,
                }}
              >
                {levelInfo.priceScopeNote}
              </p>

              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: 11.8,
                  lineHeight: 1.4,
                  color: T.mute,
                }}
              >
                {data.notaPago ||
                  "Matrícula única, sin costos ocultos ni cobros recurrentes."}
              </p>
            </div>
          </div>

          {/* Columna derecha: financiamiento y medios habilitados */}
          <div
            style={{
              padding: "22px 24px",
              borderLeft: `1px solid ${T.rule}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 11.5,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: T.mute,
                  marginBottom: 6,
                }}
              >
                {data.cuotas > 0 ? "Financiamiento directo" : "Modalidad de pago"}
              </div>
              <div
                style={{
                  fontSize: 18,
                  lineHeight: 1.28,
                  fontWeight: 700,
                  color: accentText,
                  letterSpacing: "-0.015em",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {cuotasText}
              </div>
              {data.notaCuotas ? (
                <p
                  style={{
                    margin: "5px 0 0",
                    fontSize: 11.8,
                    lineHeight: 1.4,
                    color: T.inkSoft,
                  }}
                >
                  {data.notaCuotas}
                </p>
              ) : null}

              <div
                style={{
                  marginTop: 16,
                  paddingTop: 14,
                  borderTop: `1px solid ${T.rule}`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: T.mute,
                    marginBottom: 8,
                  }}
                >
                  Medios de pago habilitados
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {paymentMethods.map((method) => (
                    <div
                      key={method}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 12.5,
                        color: T.charcoal,
                        fontWeight: 500,
                      }}
                    >
                      <CrispCheckIcon color={T.ok} size={14} />
                      <span>{method}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Estructura de niveles sin cajas cerradas */}
        <div style={{ marginBottom: 18 }}>
          <SectionDividerLabel
            label={
              levelInfo.isTwoLevel
                ? "Cómo funcionan los 2 niveles"
                : "Estructura de nivel único"
            }
            rightLabel={
              levelInfo.isTwoLevel
                ? "Inscripción independiente por nivel"
                : "Sin separación en Básico/Avanzado"
            }
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: levelInfo.levelCards.length > 1 ? "1fr 1fr" : "1fr",
              gap: 24,
            }}
          >
            {levelInfo.levelCards.map((card) => (
              <div
                key={card.code}
                style={{
                  paddingTop: 10,
                  borderTop: `2px solid ${accent}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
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
                      fontSize: 11,
                      color: T.mute,
                    }}
                  >
                    {card.badge}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: T.charcoal,
                    letterSpacing: "-0.01em",
                    marginBottom: 3,
                  }}
                >
                  {card.name}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    lineHeight: 1.42,
                    color: T.inkSoft,
                  }}
                >
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Qué incluye tu inscripción: retícula abierta 2x3 con filetes finos */}
        <div>
          <SectionDividerLabel
            label="Qué incluye tu inscripción"
            rightLabel="Acceso completo incluido en el arancel"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0 26px",
            }}
          >
            {DEFAULT_INCLUDED_ITEMS.map((item) => (
              <div
                key={item.code}
                style={{
                  padding: "10px 0",
                  borderBottom: `1px solid ${T.rule}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 8,
                    marginBottom: 2,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 700,
                      color: accentText,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {item.code}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: T.charcoal,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {item.title}
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 11.8,
                    lineHeight: 1.4,
                    color: T.inkSoft,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Banda comercial inferior luminosa */}
        <div
          style={{
            marginTop: "auto",
            padding: "14px 18px",
            borderTop: `1.5px solid ${T.charcoal}`,
            background: T.stone,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: accentText,
                marginBottom: 2,
              }}
            >
              Inscripción personal o corporativa
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: T.charcoal,
              }}
            >
              Reserva tu cupo hoy o solicita factura para tu equipo
            </div>
            <div
              style={{
                fontSize: 12,
                color: T.mute,
                marginTop: 2,
              }}
            >
              Emitimos documento tributario para empresas y entregamos cotización formal el mismo día.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <BrochureCtaLink
              href={data.inscripcionUrl}
              label="Inscribirme"
              variant="primary"
              accentColor={data.accentColor}
            />
            {data.whatsappUrl ? (
              <BrochureCtaLink
                href={data.whatsappUrl}
                label="Hablar por WhatsApp"
                variant="whatsapp"
                accentColor={data.accentColor}
              />
            ) : null}
          </div>
        </div>
      </div>
    </BrochureA4Sheet>
  );
}
