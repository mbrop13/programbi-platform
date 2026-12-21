/**
 * Quote Email Template — v2 Editorial Atelier.
 * Hero editorial con caja de precio elevada, franja de horarios suiza,
 * comparativa lado a lado Individual vs. Pack en moneda local, grid 01-04
 * del temario, retratos reales del equipo docente y firma de Manuel Oliva.
 */

import { escapeHtml } from "@/lib/security/escape";
import {
  EMAIL_FONT_MONO,
  EMAIL_WHATSAPP_BASE,
  renderManuelSignature,
  wrapAtelierEmail,
} from "./atelier-layout";

export interface EmailInstructor {
  name: string;
  role: string;
  title: string;
  imageUrl: string;
  credentials: string[];
}

export interface EmailCourseItem {
  slug: string;
  title: string;
  heroLabel: string;
  tagline: string;
  levelName: string;
  durationHours: number;
  startDate: string;
  startDateLines?: string[];
  originalPrice: string;
  finalPrice: string;
  originalPriceValue: number;
  finalPriceValue: number;
  hasDiscount: boolean;
  discountPercent: number;
  savings: string;
  priceNote?: string;
  color: string;
  checkoutUrl: string;
  courseUrl: string;
  brochureUrl: string;
  highlights: string[];
  instructors: EmailInstructor[];
  includes?: string[];
  pais?: string;
  countryName?: string;
  currencyCode?: string;
  hasInstallments?: boolean;
  installmentsText?: string;
  scheduleDateShort?: string;
  scheduleDaysShort?: string;
  scheduleTimeShort?: string;
  scheduleZoneLabel?: string;
}

export interface EmailPackInfo {
  showPackRecommendation: boolean;
  origPrice: string;
  offerPrice: string;
  savingPercent: number;
  url: string;
  checkoutUrl: string;
  hasDiscount?: boolean;
  savingBadge?: string;
  savingsVsThree?: string;
}

const INSTRUCTORES_RESPALDO: EmailInstructor[] = [
  {
    name: "Manuel Oliva",
    role: "CEO ProgramBI",
    title: "Magíster Data Science",
    imageUrl: "",
    credentials: ["Magíster Data Science (UAI)."],
  },
  {
    name: "Emanuel Berrocal",
    role: "Portfolio Manager",
    title: "Ing. Civil Matemático",
    imageUrl: "",
    credentials: ["Ing. Civil Matemático, U. Chile."],
  },
  {
    name: "Rodrigo Vega",
    role: "Analista BI",
    title: "Analista BI · U. Chile",
    imageUrl: "",
    credentials: ["Ingeniero Comercial, U. Chile."],
  },
];

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function uniqueInstructors(...lists: EmailCourseItem[][]): EmailInstructor[] {
  const vistos = new Set<string>();
  const equipo: EmailInstructor[] = [];
  for (const lista of lists) {
    for (const curso of lista) {
      for (const profesor of curso.instructors ?? []) {
        if (!profesor?.name || vistos.has(profesor.name)) continue;
        vistos.add(profesor.name);
        equipo.push(profesor);
      }
    }
  }
  return equipo;
}

function splitPriceCode(formatted: string, fallbackCode: string): { amount: string; code: string } {
  const trimmed = (formatted || "").trim();
  const match = trimmed.match(/^(.+?)\s+([A-Z]{3})$/);
  if (match) {
    return { amount: match[1].trim(), code: match[2] };
  }
  return { amount: trimmed, code: fallbackCode };
}

function shortFacultySubtitle(p: EmailInstructor): string {
  if (p.name === "Manuel Oliva") return "Magíster Data Science";
  if (p.name === "Emanuel Berrocal") return "Ing. Civil Matemático";
  if (p.name === "Rodrigo Vega") return "Analista BI · U. Chile";
  return p.role || p.title;
}

function mentorCell(p: EmailInstructor, width: string, padRight: string) {
  const initials = initialsOf(p.name);
  const imgHtml = p.imageUrl
    ? `<img src="${escapeHtml(p.imageUrl)}" width="38" height="38" alt="${escapeHtml(p.name)}" style="width:38px;height:38px;border-radius:9999px;object-fit:cover;border:1px solid #D2D6DC;display:block;" />`
    : `<div style="width:38px;height:38px;border-radius:9999px;background-color:#EBEBE6;color:#111214;text-align:center;line-height:38px;font-size:12px;font-weight:700;">${escapeHtml(initials)}</div>`;

  return `<td class="mentor-cell" width="${width}" valign="top" style="padding-right:${padRight};">
    <table cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td valign="middle" style="padding-right:8px;">${imgHtml}</td>
        <td valign="middle" style="font-size:11.5px;line-height:1.3;">
          <div style="font-weight:700;color:#111214;">${escapeHtml(p.name)}</div>
          <div style="color:#5F6670;">${escapeHtml(shortFacultySubtitle(p))}</div>
        </td>
      </tr>
    </table>
  </td>`;
}

function syllabusCell(indexLabel: string, text: string) {
  const raw = text.trim();
  const sepIdx = raw.indexOf(":");
  const title = sepIdx > 0 && sepIdx <= 40 ? raw.slice(0, sepIdx).trim() : raw;
  const desc = sepIdx > 0 && sepIdx <= 40 ? raw.slice(sepIdx + 1).trim() : "";

  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8F7F4;border:1px solid #EAE8E2;border-radius:10px;">
    <tr>
      <td style="padding:13px 14px;">
        <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;margin-bottom:3px;">${indexLabel}</div>
        <div style="font-size:13px;font-weight:700;color:#111214;margin-bottom:${desc ? "2px" : "0"};line-height:1.3;">${escapeHtml(title)}</div>
        ${desc ? `<div style="font-size:12px;color:#4B5058;line-height:1.45;">${escapeHtml(desc)}</div>` : ""}
      </td>
    </tr>
  </table>`;
}

export function buildQuoteEmailHtml(
  nombre: string,
  selectedCourses: EmailCourseItem[],
  recommendedCourses: EmailCourseItem[],
  packRecommendation: EmailPackInfo,
  catalogUrl = "https://www.programbi.com/cursos",
  pais?: string
): string {
  const safeNombre = escapeHtml(nombre.trim() || "Hola");
  const featured = selectedCourses[0];
  const extraCourses = selectedCourses.slice(1);

  const countryName = featured?.countryName || (pais === "ec" ? "Ecuador" : "Chile");
  const currencyCode = featured?.currencyCode || "CLP";
  const rightLabel = `Cotización · ${countryName} (${currencyCode})`;

  const year = new Date().getFullYear();

  const priceSplit = featured
    ? splitPriceCode(featured.finalPrice, currencyCode)
    : { amount: "", code: currencyCode };

  const savingsBadge =
    featured && featured.hasDiscount && featured.discountPercent > 0
      ? `${featured.discountPercent}% OFF · Matrícula incluida`
      : "Matrícula incluida";

  const preheaderParts = [
    featured?.scheduleTimeShort && featured?.scheduleZoneLabel
      ? `${featured.scheduleTimeShort}, ${featured.scheduleZoneLabel}.`
      : featured?.startDate
        ? `${featured.startDate}.`
        : "",
    packRecommendation.showPackRecommendation && featured
      ? `Comparativa en ${currencyCode}: curso individual (${featured.finalPrice}) vs. Pack Especialización (${packRecommendation.offerPrice}).`
      : featured
        ? `Valor vigente en ${currencyCode}: ${featured.finalPrice}. Incluye temario en PDF.`
        : "Revisa tu cotización personalizada de ProgramBI.",
  ];
  const preheader = preheaderParts.filter(Boolean).join(" ");

  const heroTitle = featured ? featured.title : "Tu cotización personalizada";
  const heroSubtitle = featured
    ? `Hola ${safeNombre}, aquí tienes tu cotización con fechas vigentes, temario completo en PDF y valores oficiales para <strong style="color:#111214;font-weight:600;">${escapeHtml(countryName)}</strong>.`
    : `Hola ${safeNombre}, aquí tienes el detalle de los programas de ProgramBI.`;

  const heroHtml = `
    <tr>
      <td class="pad-x" style="padding:26px 30px 24px;background-color:#F4F7FC;border-bottom:1px solid #DCE6F5;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="stack-col" valign="middle" style="padding-right:18px;">
              <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:8px;">
                01 &middot; Programa cotizado
              </div>
              <h1 class="h1-title" style="margin:0 0 10px;font-size:26px;font-weight:800;color:#111214;letter-spacing:-0.03em;line-height:1.15;">
                ${escapeHtml(heroTitle)}
              </h1>
              <p style="margin:0 0 12px;font-size:14px;line-height:1.55;color:#4B5058;">
                ${heroSubtitle}
              </p>
              ${
                featured
                  ? `<div style="font-size:12px;font-weight:600;color:#5F6670;">
                      ${featured.durationHours} horas en vivo &middot; Zoom + Campus virtual
                    </div>`
                  : ""
              }
            </td>
            ${
              featured
                ? `<td class="stack-col stack-gap" valign="middle" style="width:214px;min-width:214px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #CFD9EA;border-top:3px solid #0B63C5;border-radius:12px;overflow:hidden;">
                      <tr>
                        <td style="padding:16px 16px 14px;text-align:center;">
                          ${
                            featured.hasDiscount
                              ? `<div style="font-size:12px;color:#5F6670;text-decoration:line-through;font-variant-numeric:tabular-nums;margin-bottom:2px;">Lista ${escapeHtml(featured.originalPrice)}</div>`
                              : `<div style="font-family:${EMAIL_FONT_MONO};font-size:10px;color:#5F6670;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:3px;">Valor oficial</div>`
                          }
                          <div class="price-hero" style="font-size:30px;font-weight:800;color:#111214;letter-spacing:-0.035em;line-height:1.05;font-variant-numeric:tabular-nums;">
                            ${escapeHtml(priceSplit.amount)}<span style="font-size:11.5px;font-weight:700;color:#5F6670;margin-left:3px;letter-spacing:0.02em;">${escapeHtml(priceSplit.code)}</span>
                          </div>
                          <div style="margin-top:8px;">
                            <span style="display:inline-block;background-color:#ECF8F2;border:1px solid #BBF7D0;color:#0E7A4D;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:6px;">
                              ${escapeHtml(savingsBadge)}
                            </span>
                          </div>
                          ${
                            featured.hasInstallments && featured.installmentsText
                              ? `<div style="margin-top:7px;font-size:11px;color:#4B5058;line-height:1.35;">${escapeHtml(featured.installmentsText)}</div>`
                              : ""
                          }
                          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">
                            <tr>
                              <td style="background-color:#111214;border-radius:8px;">
                                <a href="${escapeHtml(featured.checkoutUrl)}" target="_blank" style="display:block;padding:11px 12px;font-size:13px;font-weight:700;color:#FFFFFF;text-align:center;text-decoration:none;">
                                  Inscribirme ahora
                                </a>
                              </td>
                            </tr>
                          </table>
                          <div style="margin-top:9px;">
                            <a href="${escapeHtml(featured.brochureUrl)}" target="_blank" style="font-size:11.5px;font-weight:600;color:#0B63C5;text-decoration:underline;">
                              Descargar temario (PDF)
                            </a>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>`
                : ""
            }
          </tr>
        </table>
      </td>
    </tr>`;

  // Franja de horarios estilo tabla suiza
  const scheduleDateLabel = featured?.scheduleDateShort || featured?.startDate || "Por confirmar";
  const scheduleDaysLabel = featured?.scheduleDaysShort || "Clases en vivo";
  const scheduleTimeLabel = featured?.scheduleTimeShort || "Por confirmar";
  const scheduleZoneLabel = featured?.scheduleZoneLabel || `Hora de ${countryName}`;

  const scheduleBarHtml = featured
    ? `<tr>
        <td style="padding:0;background-color:#FFFFFF;border-bottom:1px solid #E6E8EE;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td class="stack-col pad-x" width="32%" valign="top" style="padding:15px 14px 15px 30px;">
                <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Inicio</div>
                <div style="font-size:14px;font-weight:700;color:#111214;font-variant-numeric:tabular-nums;">${escapeHtml(scheduleDateLabel)}</div>
                <div style="font-size:11.5px;color:#5F6670;">${year}</div>
              </td>
              <td class="stack-col pad-x border-l-reset" width="30%" valign="top" style="padding:15px 14px;border-left:1px solid #E6E8EE;">
                <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Días</div>
                <div style="font-size:14px;font-weight:700;color:#111214;">${escapeHtml(scheduleDaysLabel)}</div>
                <div style="font-size:11.5px;color:#5F6670;">${featured.durationHours} horas en vivo</div>
              </td>
              <td class="stack-col pad-x border-l-reset" width="38%" valign="top" style="padding:15px 30px 15px 14px;border-left:1px solid #E6E8EE;">
                <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Horario local</div>
                <div style="font-size:14px;font-weight:700;color:#111214;font-variant-numeric:tabular-nums;">${escapeHtml(scheduleTimeLabel)}</div>
                <div style="font-size:11.5px;font-weight:600;color:#0B63C5;">${escapeHtml(scheduleZoneLabel)}</div>
              </td>
            </tr>
          </table>
          ${
            featured.startDateLines && featured.startDateLines.length > 0
              ? `<div class="pad-x" style="padding:0 30px 14px;font-size:12px;color:#4B5058;line-height:1.55;">
                  ${featured.startDateLines.map((line) => escapeHtml(line)).join("<br/>")}
                </div>`
              : ""
          }
        </td>
      </tr>`
    : "";

  // Cursos adicionales si el usuario seleccionó más de uno
  const extraCoursesHtml =
    extraCourses.length > 0
      ? `<tr>
          <td class="pad-x" style="padding:20px 30px 4px;">
            <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
              Otros programas que también cotizaste
            </div>
            ${extraCourses
              .map(
                (c) => `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E4E6EB;border-radius:10px;margin-bottom:10px;">
                  <tr>
                    <td class="stack-col" style="padding:12px 15px;">
                      <div style="font-size:13.5px;font-weight:700;color:#111214;">${escapeHtml(c.title)}</div>
                      <div style="font-size:12px;color:#5F6670;margin-top:2px;">${escapeHtml(c.startDate)}</div>
                    </td>
                    <td class="stack-col" align="right" style="padding:12px 15px;text-align:right;white-space:nowrap;">
                      <div style="font-size:15px;font-weight:800;color:#111214;font-variant-numeric:tabular-nums;">${escapeHtml(c.finalPrice)}</div>
                      <a href="${escapeHtml(c.brochureUrl)}" target="_blank" style="font-size:11.5px;font-weight:600;color:#0B63C5;text-decoration:none;">Ver temario</a>
                    </td>
                  </tr>
                </table>`
              )
              .join("")}
          </td>
        </tr>`
      : "";

  // Sección 02: Comparativa en moneda local / USD (Individual vs. Pack)
  let comparisonSectionHtml = "";
  if (packRecommendation.showPackRecommendation && featured) {
    const packBadge =
      packRecommendation.savingBadge ||
      (packRecommendation.hasDiscount && packRecommendation.savingPercent > 0
        ? `${packRecommendation.savingPercent}% vs lista · Pagas 2 y llevas 3`
        : "3 cursos · 60 horas en vivo");
    const savingsVsThree =
      packRecommendation.savingsVsThree || "Ahorras frente a comprar 3 cursos por separado";

    comparisonSectionHtml = `
      <tr>
        <td class="pad-x" style="padding:24px 30px 22px;">
          <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:4px;">
            02 &middot; Comparativa en ${escapeHtml(currencyCode)} (${escapeHtml(countryName)})
          </div>
          <h2 style="margin:0 0 14px;font-size:18px;font-weight:800;color:#111214;letter-spacing:-0.02em;">
            Curso individual o ruta completa en ${escapeHtml(currencyCode)}
          </h2>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td class="stack-col" width="48%" valign="top">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #D2D6DC;border-radius:12px;">
                  <tr>
                    <td style="padding:18px 18px 16px;">
                      <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:700;color:#5F6670;letter-spacing:0.07em;text-transform:uppercase;margin-bottom:5px;">
                        Opción 1 &middot; 1 curso
                      </div>
                      <div style="font-size:15px;font-weight:800;color:#111214;margin-bottom:10px;line-height:1.25;">
                        ${escapeHtml(featured.title)}
                      </div>
                      <div style="font-size:22px;font-weight:800;color:#111214;font-variant-numeric:tabular-nums;letter-spacing:-0.025em;line-height:1.1;">
                        ${escapeHtml(featured.finalPrice)}
                      </div>
                      <div style="font-size:11.5px;color:#5F6670;margin:4px 0 12px;">
                        ${featured.hasDiscount ? `Lista ${escapeHtml(featured.originalPrice)} &middot; ${featured.durationHours} h` : `${featured.durationHours} horas en vivo`}
                      </div>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #ECEEF2;font-size:12px;color:#4B5058;line-height:1.55;">
                        <tr><td style="padding-top:10px;padding-bottom:4px;"><strong style="color:#111214;">1</strong> programa especializado</td></tr>
                        <tr><td style="padding-bottom:4px;">Clases en vivo + grabaciones</td></tr>
                        <tr><td style="padding-bottom:12px;">Certificado verificable</td></tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border:1px solid #D2D6DC;border-radius:8px;background-color:#FFFFFF;">
                            <a href="${escapeHtml(featured.checkoutUrl)}" target="_blank" style="display:block;padding:10px;font-size:12.5px;font-weight:700;color:#111214;text-align:center;text-decoration:none;">
                              Elegir solo ${escapeHtml(featured.heroLabel)}
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
              <td class="grid-spacer" width="4%">&nbsp;</td>
              <td class="stack-col stack-gap" width="48%" valign="top">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#111214;border:1px solid #111214;border-top:3px solid #0B63C5;border-radius:12px;">
                  <tr>
                    <td style="padding:16px 18px 16px;">
                      <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:700;color:#93C5FD;letter-spacing:0.07em;text-transform:uppercase;margin-bottom:5px;">
                        Recomendado &middot; 3 cursos
                      </div>
                      <div style="font-size:15px;font-weight:800;color:#FFFFFF;margin-bottom:10px;line-height:1.25;">
                        Pack Especialización en Datos
                      </div>
                      <div style="font-size:22px;font-weight:800;color:#FFFFFF;font-variant-numeric:tabular-nums;letter-spacing:-0.025em;line-height:1.1;">
                        ${escapeHtml(packRecommendation.offerPrice)}
                      </div>
                      <div style="font-size:11px;font-weight:600;color:#4ADE80;margin:5px 0 11px;">
                        ${escapeHtml(packBadge)}
                      </div>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #2A2C33;font-size:12px;color:#D0D4DC;line-height:1.55;">
                        <tr><td style="padding-top:10px;padding-bottom:4px;"><strong style="color:#FFFFFF;">60 horas:</strong> SQL + Power BI + Python</td></tr>
                        <tr><td style="padding-bottom:4px;">${escapeHtml(savingsVsThree)}</td></tr>
                        <tr><td style="padding-bottom:12px;">3 certificados verificables</td></tr>
                      </table>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-radius:8px;background-color:#FFFFFF;">
                            <a href="${escapeHtml(packRecommendation.url)}" target="_blank" style="display:block;padding:10px;font-size:12.5px;font-weight:700;color:#111214;text-align:center;text-decoration:none;">
                              Ver Pack Especialización
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
          ${
            featured.priceNote
              ? `<p style="margin:12px 0 0;font-size:11.5px;color:#5F6670;line-height:1.45;">${escapeHtml(featured.priceNote)}</p>`
              : ""
          }
        </td>
      </tr>`;
  } else if (recommendedCourses.length > 0) {
    const recItems = recommendedCourses.slice(0, 2);
    comparisonSectionHtml = `
      <tr>
        <td class="pad-x" style="padding:22px 30px 16px;">
          <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
            02 &middot; Otros programas con próximo inicio (${escapeHtml(currencyCode)})
          </div>
          ${recItems
            .map(
              (c) => `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E4E6EB;border-radius:10px;margin-bottom:10px;">
                <tr>
                  <td class="stack-col" style="padding:12px 15px;">
                    <div style="font-size:13.5px;font-weight:700;color:#111214;">${escapeHtml(c.title)}</div>
                    <div style="font-size:12px;color:#5F6670;margin-top:2px;">${escapeHtml(c.scheduleDateShort || c.startDate)}</div>
                  </td>
                  <td class="stack-col" align="right" style="padding:12px 15px;text-align:right;white-space:nowrap;">
                    <div style="font-size:15px;font-weight:800;color:#111214;font-variant-numeric:tabular-nums;">${escapeHtml(c.finalPrice)}</div>
                    <a href="${escapeHtml(c.courseUrl)}" target="_blank" style="font-size:11.5px;font-weight:600;color:#0B63C5;text-decoration:none;">Ver temario</a>
                  </td>
                </tr>
              </table>`
            )
            .join("")}
          ${
            featured?.priceNote
              ? `<p style="margin:6px 0 0;font-size:11.5px;color:#5F6670;line-height:1.45;">${escapeHtml(featured.priceNote)}</p>`
              : ""
          }
        </td>
      </tr>`;
  }

  // Sección 03: Grid numerado 2x2 del temario
  const highlights = (featured?.highlights ?? []).filter(Boolean).slice(0, 4);
  const syllabusGridHtml =
    highlights.length > 0
      ? `<tr>
          <td class="pad-x" style="padding:0 30px 24px;">
            <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
              03 &middot; Qué vas a construir en el curso
            </div>
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="stack-col" width="48%" valign="top" style="padding-bottom:10px;">
                  ${syllabusCell("01", highlights[0])}
                </td>
                <td class="grid-spacer" width="4%">&nbsp;</td>
                <td class="stack-col" width="48%" valign="top" style="padding-bottom:10px;">
                  ${highlights[1] ? syllabusCell("02", highlights[1]) : "&nbsp;"}
                </td>
              </tr>
              ${
                highlights[2]
                  ? `<tr>
                      <td class="stack-col" width="48%" valign="top">
                        ${syllabusCell("03", highlights[2])}
                      </td>
                      <td class="grid-spacer" width="4%">&nbsp;</td>
                      <td class="stack-col stack-gap" width="48%" valign="top">
                        ${highlights[3] ? syllabusCell("04", highlights[3]) : "&nbsp;"}
                      </td>
                    </tr>`
                  : ""
              }
            </table>
          </td>
        </tr>`
      : "";

  const equipoDocente = uniqueInstructors(selectedCourses, recommendedCourses).slice(0, 3);
  const facultyList = equipoDocente.length > 0 ? equipoDocente : INSTRUCTORES_RESPALDO;
  const facultyCellsHtml = facultyList
    .map((p, idx) =>
      mentorCell(p, idx === 2 ? "34%" : "33%", idx < facultyList.length - 1 ? "8px" : "0")
    )
    .join("");

  const waHref = `${EMAIL_WHATSAPP_BASE}?text=${encodeURIComponent(
    `Hola, recibí mi cotización de ${featured?.title || "cursos"} (${countryName})`
  )}`;

  const bodyHtml = `
    ${heroHtml}
    ${scheduleBarHtml}
    ${extraCoursesHtml}
    ${comparisonSectionHtml}
    ${syllabusGridHtml}

    <tr>
      <td class="pad-x" style="padding:18px 30px;border-top:1px solid #E6E8EE;">
        <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
          Equipo docente
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            ${facultyCellsHtml}
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:12px 30px;background-color:#F5F4F0;border-top:1px solid #EAE8E2;border-bottom:1px solid #EAE8E2;font-size:12px;color:#4B5058;line-height:1.5;">
        Más de 5.000 profesionales capacitados en <strong style="color:#111214;font-weight:600;">AngloAmerican &middot; Deloitte &middot; Banco de Chile &middot; SQM &middot; Cencosud &middot; BCI &middot; Tottus</strong>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:20px 30px 24px;">
        <p style="margin:0;font-size:13.5px;color:#4B5058;line-height:1.55;">
          Si tienes dudas sobre el temario, la moneda de cobro o necesitas factura para tu empresa, responde directamente a este correo o
          <a href="${waHref}" target="_blank" style="color:#0B63C5;font-weight:600;text-decoration:none;">escríbenos por WhatsApp</a>.
        </p>
        ${renderManuelSignature()}
      </td>
    </tr>
  `;

  return wrapAtelierEmail({
    title: `Tu cotización de ${heroTitle} | ProgramBI`,
    preheader,
    barColor: "#0B63C5",
    rightLabel,
    bodyHtml,
    catalogUrl,
  });
}
