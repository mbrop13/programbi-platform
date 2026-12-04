import type { CourseBrochureData } from "@/lib/brochure/brochure-data";
import {
  type PlannedBrochureModule,
  describeCourseLevels,
  formatSyllabusGroupHeader,
  planBrochureSyllabus,
} from "@/lib/brochure/brochure-pages";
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
  SheetTitleBlock,
} from "@/components/brochure/BrochurePrimitives";

export type BrochureSyllabusSheetsProps = {
  data: CourseBrochureData;
  startPage?: number;
  totalPages: number;
};

type ModuleRow =
  | { type: "full"; mod: PlannedBrochureModule }
  | { type: "pair"; left: PlannedBrochureModule; right?: PlannedBrochureModule };

function groupModulesIntoRows(modules: PlannedBrochureModule[]): ModuleRow[] {
  const rows: ModuleRow[] = [];
  let i = 0;
  while (i < modules.length) {
    const current = modules[i];
    if (current.span === 2) {
      rows.push({ type: "full", mod: current });
      i += 1;
    } else {
      const next = modules[i + 1];
      if (next && next.span === 1) {
        rows.push({ type: "pair", left: current, right: next });
        i += 2;
      } else {
        rows.push({ type: "pair", left: current });
        i += 1;
      }
    }
  }
  return rows;
}

function TopicList({
  topics,
  twoColumns,
  accentText,
}: {
  topics: string[];
  twoColumns: boolean;
  accentText: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: twoColumns ? "1fr 1fr" : "1fr",
        gap: "4px 22px",
      }}
    >
      {topics.map((topic, idx) => (
        <div
          key={idx}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            fontSize: 11.8,
            lineHeight: 1.4,
            color: T.inkSoft,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 4,
              height: 4,
              marginTop: 6,
              borderRadius: 1,
              background: accentText,
              opacity: 0.75,
              flexShrink: 0,
            }}
          />
          <span>{topic}</span>
        </div>
      ))}
    </div>
  );
}

function stripLeadingModulePrefix(title: string): string {
  return title.replace(/^M[óo]dulo\s+\d+\s*[.:—-]\s*/i, "").trim() || title;
}

function ModuleBlock({
  mod,
  accentText,
  isFullWidth,
}: {
  mod: PlannedBrochureModule;
  accentText: string;
  isFullWidth: boolean;
}) {
  const code = String(mod.moduleNumber).padStart(2, "0");
  const cleanTitle = stripLeadingModulePrefix(mod.title);

  return (
    <article
      style={{
        borderBottom: `1px solid ${T.rule}`,
        padding: "10px 2px 12px",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 4,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.06em",
            color: accentText,
            fontVariantNumeric: "tabular-nums",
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
              color: T.mute,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {mod.hours} h
          </span>
        ) : null}
      </div>

      <h3
        style={{
          margin: "0 0 8px",
          fontSize: 14.5,
          lineHeight: 1.24,
          fontWeight: 700,
          letterSpacing: "-0.015em",
          color: T.charcoal,
        }}
      >
        {cleanTitle}
      </h3>

      <TopicList
        topics={mod.topics ?? []}
        twoColumns={isFullWidth}
        accentText={accentText}
      />
    </article>
  );
}

/**
 * Hojas 6..N — Índice Académico Suizo.
 * Módulos separados por filetes finos sin tarjetas redondeadas y cierre
 * luminoso sobre piedra cálida (#F5F3EC).
 */
export function BrochureSyllabusSheets({
  data,
  startPage = 6,
  totalPages,
}: BrochureSyllabusSheetsProps) {
  const accent = accentOf(data.accentColor);
  const accentText = accentInk(data.accentColor);

  const pages = planBrochureSyllabus(data);
  const levelInfo = describeCourseLevels(data);
  const totalModules =
    data.modulesCount ||
    pages.reduce((acc, p) => acc + p.moduleCount, 0);

  const cuotasCopy =
    data.cuotaTexto || data.etiquetaCuotas;

  return (
    <>
      {pages.map((page, pageIdx) => {
        const pageNumber = startPage + pageIdx;
        const isLastPage = pageIdx === pages.length - 1;
        const pageModules = page.groups.flatMap((g) => g.modules);
        const firstNum = pageModules[0]?.moduleNumber;
        const lastNum = pageModules[pageModules.length - 1]?.moduleNumber;
        const rangeLabel =
          firstNum && lastNum
            ? firstNum === lastNum
              ? `Módulo ${String(firstNum).padStart(2, "0")} de ${totalModules}`
              : `Módulos ${String(firstNum).padStart(2, "0")} a ${String(lastNum).padStart(2, "0")} de ${totalModules}`
            : `Cierre del programa`;

        return (
          <BrochureA4Sheet
            key={`syllabus-sheet-${pageNumber}`}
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
                sectionNumber="05"
                kicker="Temario módulo a módulo"
                title="Programa Académico Detallado"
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
                      {rangeLabel}
                    </div>
                    <div>{levelInfo.syllabusRightNote}</div>
                  </div>
                }
              />

              {/* Nota explicativa de niveles en la primera hoja de temario */}
              {pageIdx === 0 ? (
                <div
                  style={{
                    marginBottom: 12,
                    padding: "9px 14px",
                    background: T.stone,
                    borderLeft: `3px solid ${accent}`,
                    fontSize: 11.8,
                    lineHeight: 1.4,
                    color: T.inkSoft,
                  }}
                >
                  <strong style={{ color: T.charcoal }}>
                    {levelInfo.isTwoLevel ? "Dos niveles disponibles: " : "Nivel único: "}
                  </strong>
                  {levelInfo.syllabusGuideBanner}
                </div>
              ) : null}

              {/* Grupos por nivel y filas adaptables */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {page.groups.map((grp, gIdx) => {
                  const rows = groupModulesIntoRows(grp.modules);
                  const groupHeader = formatSyllabusGroupHeader(
                    data,
                    grp.levelLabel
                  );
                  return (
                    <div
                      key={`${grp.levelLabel}-${gIdx}`}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      {/* Cabecera de nivel editorial (sin barra negra) */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "8px 0 7px 12px",
                          borderTop: `1.5px solid ${T.charcoal}`,
                          borderBottom: `1px solid ${T.rule}`,
                          borderLeft: `3px solid ${accent}`,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 14.5,
                            fontWeight: 700,
                            letterSpacing: "-0.015em",
                            color: T.charcoal,
                          }}
                        >
                          {groupHeader.title}
                        </span>
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: accentText,
                          }}
                        >
                          {groupHeader.badge}
                        </span>
                      </div>

                      {rows.map((row, rIdx) =>
                        row.type === "full" ? (
                          <ModuleBlock
                            key={`full-${row.mod.moduleNumber}-${rIdx}`}
                            mod={row.mod}
                            accentText={accentText}
                            isFullWidth
                          />
                        ) : (
                          <div
                            key={`pair-${row.left.moduleNumber}-${rIdx}`}
                            style={{
                              display: "grid",
                              gridTemplateColumns: row.right ? "1fr 1fr" : "1fr",
                              gap: 22,
                              alignItems: "stretch",
                            }}
                          >
                            <ModuleBlock
                              mod={row.left}
                              accentText={accentText}
                              isFullWidth={!row.right}
                            />
                            {row.right ? (
                              <ModuleBlock
                                mod={row.right}
                                accentText={accentText}
                                isFullWidth={false}
                              />
                            ) : null}
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Cierre ejecutivo luminoso sobre piedra cálida */}
              {isLastPage ? (
                <div
                  style={{
                    marginTop: "auto",
                    background: T.stone,
                    borderTop: `3px solid ${accent}`,
                    borderBottom: `1.5px solid ${T.charcoal}`,
                    padding: "18px 22px",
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
                        marginBottom: 4,
                      }}
                    >
                      Inscripción abierta · Edición {data.paisNombre}
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                        color: T.charcoal,
                        marginBottom: 4,
                      }}
                    >
                      {/^curso\b/i.test(data.title)
                        ? "¿Listo para comenzar este programa?"
                        : `¿Listo para dominar ${data.title}?`}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 26,
                          fontWeight: 700,
                          color: T.charcoal,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {data.precioFormateado}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: accentText,
                        }}
                      >
                        {data.moneda} · {levelInfo.closingScopeLabel} · {cuotasCopy}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                      flexShrink: 0,
                      width: 210,
                    }}
                  >
                    <BrochureCtaLink
                      href={data.inscripcionUrl}
                      label="Inscribirme ahora"
                      variant="primary"
                      accentColor={data.accentColor}
                      style={{ width: "100%" }}
                    />
                    {data.whatsappUrl ? (
                      <BrochureCtaLink
                        href={data.whatsappUrl}
                        label="Hablar por WhatsApp"
                        variant="whatsapp"
                        accentColor={data.accentColor}
                        style={{ width: "100%" }}
                      />
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </BrochureA4Sheet>
        );
      })}
    </>
  );
}
