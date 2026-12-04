import type { CourseBrochureData } from "@/lib/brochure/brochure-data";
import {
  FONT_CERT,
  FONT_MONO,
  FONT_SANS,
  T,
  accentInk,
  accentOf,
} from "@/lib/brochure/brochure-theme";
import { BrochureA4Sheet } from "@/components/brochure/BrochureA4Sheet";
import {
  CrispCheckIcon,
  SectionDividerLabel,
  SheetTitleBlock,
} from "@/components/brochure/BrochurePrimitives";

export type BrochureShowcaseSheetProps = {
  data: CourseBrochureData;
  pageNumber?: number;
  totalPages: number;
};

const DEFAULT_PILLARS = [
  {
    title: "Aprende haciendo",
    description:
      "Explicación breve y práctica guiada en vivo sobre escenarios reales.",
  },
  {
    title: "Proyecto real",
    description:
      "Construyes un entregable aplicable desde la primera semana de clases.",
  },
  {
    title: "Feedback directo",
    description:
      "Profesores en ejercicio revisan tu avance y resuelven dudas en directo.",
  },
  {
    title: "Certificación verificable",
    description:
      "Diploma oficial con código único de validación y respaldo para LinkedIn.",
  },
];

/**
 * Hoja 4 — Metodología, Entregables Reales y Certificado Oficial.
 * Galería limpia sin ventanas falsas con pie editorial `Fig. 01` y
 * certificado oficial sobre tapete piedra cálida (#F5F3EC).
 */
export function BrochureShowcaseSheet({
  data,
  pageNumber = 4,
  totalPages,
}: BrochureShowcaseSheetProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);

  const pillars = (
    data.methodologyPillars?.length ? data.methodologyPillars : DEFAULT_PILLARS
  ).slice(0, 4);

  const gallery = (data.galleryImages ?? []).slice(0, 4);
  const galleryCols = gallery.length <= 3 ? Math.max(1, gallery.length) : 2;
  const galleryHeight = gallery.length === 4 ? 146 : 182;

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
          sectionNumber="03"
          kicker="Metodología y resultados"
          title="Proyectos reales y certificado"
          subtitle="Cada sesión combina criterio profesional, práctica guiada sobre casos reales y un entregable verificable."
          accentColor={data.accentColor}
        />

        {/* Los 4 pilares: retícula horizontal limpia con regla superior */}
        <div style={{ marginBottom: 18 }}>
          <SectionDividerLabel label="Los cuatro pilares del aprendizaje" />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 16,
            }}
          >
            {pillars.map((pillar, idx) => (
              <div
                key={pillar.title}
                style={{
                  borderTop: `1.5px solid ${T.charcoal}`,
                  paddingTop: 9,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 700,
                    color: accentText,
                    marginBottom: 4,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  0{idx + 1}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: T.charcoal,
                    lineHeight: 1.25,
                    marginBottom: 4,
                  }}
                >
                  {pillar.title}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 11.5,
                    lineHeight: 1.4,
                    color: T.inkSoft,
                  }}
                >
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Proyectos y entregables en marco editorial limpio (sin barra falsa) */}
        {gallery.length > 0 ? (
          <div style={{ marginBottom: 18 }}>
            <SectionDividerLabel
              label="Proyectos y entregables del programa"
              rightLabel={`${gallery.length} vistas reales`}
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${galleryCols}, minmax(0, 1fr))`,
                gap: 14,
              }}
            >
              {gallery.map((item, idx) => (
                <figure
                  key={`${item.src}-${idx}`}
                  style={{ margin: 0 }}
                >
                  <div
                    style={{
                      height: galleryHeight,
                      padding: 4,
                      background: T.paper,
                      border: `1px solid ${T.rule}`,
                      overflow: "hidden",
                      boxSizing: "border-box",
                    }}
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      crossOrigin="anonymous"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "top center",
                        display: "block",
                      }}
                    />
                  </div>
                  <figcaption
                    style={{
                      marginTop: 5,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 11.2,
                      color: T.inkSoft,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 700,
                        color: accentText,
                        flexShrink: 0,
                      }}
                    >
                      Fig. 0{idx + 1}
                    </span>
                    <span
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.title}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}

        {/* Maqueta del Certificado Oficial sobre tapete piedra cálida */}
        <div style={{ marginTop: "auto" }}>
          <SectionDividerLabel
            label="Certificación oficial ProgramBI"
            rightLabel="Validación digital incluida"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.18fr 0.82fr",
              gap: 20,
              alignItems: "stretch",
              background: T.stone,
              borderTop: `2px solid ${accent}`,
              borderBottom: `1px solid ${T.rule}`,
              padding: 16,
            }}
          >
            {/* Diploma miniatura navy + oro institucional */}
            <div
              style={{
                background: T.certNavy,
                padding: 8,
                borderRadius: 4,
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  background: "#FCFBF7",
                  border: `1.5px solid ${T.certGold}`,
                  padding: "13px 16px",
                  height: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: T.certNavy,
                    }}
                  >
                    PROGRAMBI ACADEMY
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#8A6A24",
                    }}
                  >
                    ID: PBI-VER-2026
                  </span>
                </div>

                <div style={{ textAlign: "center", padding: "6px 0" }}>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      color: T.certNavy,
                      marginBottom: 4,
                    }}
                  >
                    CERTIFICADO DE FINALIZACIÓN
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_CERT,
                      fontSize: 23,
                      lineHeight: 1.1,
                      color: T.charcoal,
                      marginBottom: 4,
                    }}
                  >
                    Nombre del Estudiante
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: T.inkSoft,
                      lineHeight: 1.35,
                    }}
                  >
                    Por aprobar satisfactoriamente el programa{" "}
                    <strong style={{ color: T.certNavy }}>{data.title}</strong> ({data.hours}h)
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    paddingTop: 6,
                    borderTop: `1px solid ${T.line}`,
                  }}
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
                        fontSize: 11,
                        color: T.mute,
                      }}
                    >
                      Director · ProgramBI
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 11,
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

            {/* Respaldo y atributos abiertos */}
            <div
              style={{
                padding: "4px 2px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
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
                    marginBottom: 5,
                  }}
                >
                  Edición {data.paisNombre}
                </div>
                <div
                  style={{
                    fontSize: 15.5,
                    fontWeight: 700,
                    color: T.charcoal,
                    lineHeight: 1.25,
                    marginBottom: 10,
                  }}
                >
                  Acreditación lista para tu CV y LinkedIn
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    "Certificado digital verificable",
                    "Emitido por ProgramBI",
                    "Campus virtual con clases y material",
                  ].map((bullet) => (
                    <div
                      key={bullet}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: T.charcoal,
                      }}
                    >
                      <CrispCheckIcon color={T.ok} size={14} />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: `1px solid ${T.rule}`,
                  fontSize: 11.5,
                  lineHeight: 1.4,
                  color: T.mute,
                }}
              >
                Incluye código único para validación directa por empleadores y áreas de selección.
              </div>
            </div>
          </div>
        </div>
      </div>
    </BrochureA4Sheet>
  );
}
