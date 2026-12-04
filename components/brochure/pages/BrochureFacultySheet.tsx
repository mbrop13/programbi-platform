import type {
  BrochureProfesor,
  CourseBrochureData,
} from "@/lib/brochure/brochure-data";
import { BROCHURE_COMPANY_LOGOS } from "@/lib/brochure/brochure-assets";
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

export type BrochureFacultySheetProps = {
  data: CourseBrochureData;
  pageNumber?: number;
  totalPages: number;
};

function cleanFacultyBio(prof: BrochureProfesor, maxChars = 420): string {
  if (prof.founderBio) {
    const raw = prof.founderBio.replace(/\s+/g, " ").trim();
    if (raw.length <= maxChars) return raw;
    const sentences = raw.match(/[^.!?]+[.!?]+/g) ?? [raw];
    let out = "";
    for (const s of sentences) {
      const candidate = out ? `${out} ${s.trim()}` : s.trim();
      if (candidate.length > maxChars && out.length > 140) break;
      out = candidate;
    }
    if (out && out.length <= maxChars + 10) return out;
    const sliced = raw.slice(0, maxChars - 10);
    const lastSpace = sliced.lastIndexOf(" ");
    return `${(lastSpace > 140 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\s]+$/, "")}.`;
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

/**
 * Hoja 5 — Claustro Docente Asimétrico y Pared de Logos Abierta.
 * Destaca al director/fundador en formato amplio arriba, co-docentes en 2
 * columnas debajo y los 12 logos de empresas sin grilla de planilla.
 */
export function BrochureFacultySheet({
  data,
  pageNumber = 5,
  totalPages,
}: BrochureFacultySheetProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);

  const profesores = (data.profesores ?? []).slice(0, 3);
  const leadProf = profesores[0];
  const otherProfs = profesores.slice(1);
  const companyLogos = (
    data.companyLogos?.length ? data.companyLogos : BROCHURE_COMPANY_LOGOS
  ).slice(0, 12);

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
          sectionNumber="04"
          kicker="Claustro docente"
          title="Aprende con quienes lideran proyectos de datos"
          subtitle="Profesores en ejercicio activo, con trayectoria comprobada en banca, minería, retail, finanzas y consultoría analítica."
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
                0{profesores.length} docentes
              </div>
              <div>{data.modality || "Zoom en vivo"}</div>
            </div>
          }
        />

        {/* Perfil principal asimétrico */}
        {leadProf ? (
          <article
            style={{
              display: "grid",
              gridTemplateColumns: "110px 1fr",
              gap: 20,
              padding: "16px 18px",
              background: T.stone,
              borderLeft: `3px solid ${accent}`,
              borderTop: `1px solid ${T.rule}`,
              borderBottom: `1px solid ${T.rule}`,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                width: 110,
                height: 136,
                borderRadius: 2,
                overflow: "hidden",
                border: `1px solid ${T.rule}`,
                background: T.wash,
                flexShrink: 0,
              }}
            >
              <img
                src={leadProf.imageUrl || "/images/logo.png"}
                alt={leadProf.name}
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

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 21,
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      color: T.charcoal,
                    }}
                  >
                    {leadProf.name}
                  </h2>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: accentText,
                    }}
                  >
                    {leadProf.role}
                  </span>
                </div>

                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 600,
                    color: T.inkSoft,
                    whiteSpace: "nowrap",
                  }}
                >
                  +{leadProf.yearsExperience} años · +{leadProf.studentCount.toLocaleString("es-CL")} alumnos
                </span>
              </div>

              {cleanCredentialLine(leadProf) ? (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 12.2,
                    fontWeight: 600,
                    color: T.charcoal,
                  }}
                >
                  {cleanCredentialLine(leadProf)}
                </div>
              ) : null}

              {cleanFacultyBio(leadProf, 480) ? (
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: T.inkSoft,
                  }}
                >
                  {cleanFacultyBio(leadProf, 480)}
                </p>
              ) : null}
            </div>
          </article>
        ) : null}

        {/* Co-docentes lado a lado en 2 columnas limpias */}
        {otherProfs.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: otherProfs.length > 1 ? "1fr 1fr" : "1fr",
              gap: 22,
              marginBottom: 18,
            }}
          >
            {otherProfs.map((prof) => {
              const bio = cleanFacultyBio(prof, 260);
              const cred = cleanCredentialLine(prof);
              return (
                <article
                  key={prof.name}
                  style={{
                    borderTop: `1px solid ${T.rule}`,
                    paddingTop: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div
                      style={{
                        width: 68,
                        height: 84,
                        borderRadius: 2,
                        overflow: "hidden",
                        border: `1px solid ${T.rule}`,
                        background: T.wash,
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={prof.imageUrl || "/images/logo.png"}
                        alt={prof.name}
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

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: 15.5,
                          fontWeight: 700,
                          letterSpacing: "-0.015em",
                          color: T.charcoal,
                        }}
                      >
                        {prof.name}
                      </h3>
                      <div
                        style={{
                          marginTop: 2,
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: accentText,
                        }}
                      >
                        {prof.role}
                      </div>
                      <div
                        style={{
                          marginTop: 3,
                          fontFamily: FONT_MONO,
                          fontSize: 11,
                          color: T.mute,
                        }}
                      >
                        +{prof.yearsExperience} años · +{prof.studentCount.toLocaleString("es-CL")} alumnos
                      </div>
                      {cred ? (
                        <div
                          style={{
                            marginTop: 4,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: T.inkSoft,
                            lineHeight: 1.35,
                          }}
                        >
                          {cred}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {bio ? (
                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        lineHeight: 1.46,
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
        ) : null}

        {/* Pared corporativa abierta de los 12 logos (sin bordes de celda) */}
        <div style={{ marginTop: "auto", paddingTop: 12 }}>
          <SectionDividerLabel
            label="Empresas cuyos equipos y profesionales han confiado en ProgramBI"
            rightLabel={`${companyLogos.length} organizaciones`}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: "16px 18px",
              padding: "12px 0",
              borderTop: `1px solid ${T.rule}`,
              borderBottom: `1px solid ${T.rule}`,
            }}
          >
            {companyLogos.map((logo) => (
              <div
                key={logo.name}
                style={{
                  height: 30,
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
                    maxHeight: 22,
                    maxWidth: "100%",
                    width: "auto",
                    objectFit: "contain",
                    filter: "grayscale(100%) contrast(1.12)",
                    opacity: 0.82,
                    display: "block",
                  }}
                />
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              fontSize: 11.5,
              color: T.mute,
            }}
          >
            <span>
              Programas abiertos para profesionales y capacitaciones cerradas in-company en toda Latinoamérica.
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 600,
                color: accentText,
                borderBottom: `2px solid ${accent}`,
                paddingBottom: 1,
                whiteSpace: "nowrap",
              }}
            >
              +15 años de experiencia aplicada
            </span>
          </div>
        </div>
      </div>
    </BrochureA4Sheet>
  );
}
