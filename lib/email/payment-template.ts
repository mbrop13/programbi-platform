/**
 * Confirmación de Compra de Curso — v2 Editorial Atelier.
 * Incluye tile de calendario con hora local, pase de acceso con botones de
 * campus y Google Calendar, stepper de onboarding en 3 columnas y comprobante
 * en la moneda real del pago.
 */

import { SITE_URL } from "@/lib/seo";
import { escapeHtml } from "@/lib/security/escape";
import {
  EMAIL_FONT_MONO,
  EMAIL_FONT_SANS,
  EMAIL_WHATSAPP_BASE,
  EMAIL_WHATSAPP_NUMBER,
  wrapAtelierEmail,
} from "./atelier-layout";

export interface PaymentEmailCourseItem {
  title: string;
  levelName: string;
  durationHours?: number;
  startDateShort: string;
  startDateFull: string;
  days: string;
  timeShort: string;
  zoneLabel: string;
  tileMonth?: string;
  tileDay?: string;
  tileSub?: string;
  calendarUrl?: string | null;
  formattedPrice: string;
}

export interface PaymentConfirmationEmailParams {
  name: string;
  email: string;
  courses: PaymentEmailCourseItem[];
  orderId: string;
  totalFormatted: string;
  localReferenceNote?: string | null;
  paymentMethod: string;
  countryName: string;
  currencyCode: string;
}

export function buildPaymentConfirmationEmailHtml(
  params: PaymentConfirmationEmailParams
): string {
  const {
    name,
    email,
    courses,
    orderId,
    totalFormatted,
    localReferenceNote,
    paymentMethod,
    countryName,
    currencyCode,
  } = params;

  const firstName = escapeHtml(name.trim().split(/\s+/)[0] || name || "Estudiante");
  const safeOrderId = escapeHtml(orderId);
  const safeEmail = escapeHtml(email);
  const safeCountry = escapeHtml(countryName);
  const safeCurrency = escapeHtml(currencyCode);
  const safeMethod = escapeHtml(paymentMethod || "Mercado Pago");
  const safeTotal = escapeHtml(totalFormatted);

  const featured = courses[0];
  const hasTile = Boolean(featured?.tileMonth && featured?.tileDay);

  const preheader = featured
    ? `Inicio ${featured.startDateFull}${featured.timeShort && featured.timeShort !== "Por confirmar" ? `, ${featured.timeShort}` : ""}. Accede a tu cuenta y revisa tu comprobante.`
    : `Recibimos tu pago en ${currencyCode}. Revisa los detalles de tu inscripción.`;

  const calendarTileHtml = hasTile
    ? `<td class="stack-col cal-wrap" valign="middle" align="right" style="width:100px;text-align:right;">
        <table cellpadding="0" cellspacing="0" border="0" align="right" style="width:94px;background-color:#FFFFFF;border:1px solid #CFD9EA;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#0B63C5;padding:5px 0;text-align:center;font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#FFFFFF;letter-spacing:0.12em;">
              ${escapeHtml(featured.tileMonth!)}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0 6px;text-align:center;font-size:30px;font-weight:800;color:#111214;line-height:1;font-variant-numeric:tabular-nums;">
              ${escapeHtml(featured.tileDay!)}
            </td>
          </tr>
          <tr>
            <td style="background-color:#F4F5F7;border-top:1px solid #ECEEF2;padding:5px 0;text-align:center;font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:700;color:#0B63C5;">
              ${escapeHtml(featured.tileSub || "")}
            </td>
          </tr>
        </table>
      </td>`
    : "";

  const accessCardsHtml = courses
    .map((c) => {
      const safeTitle = escapeHtml(c.title);
      const safeLevel = escapeHtml(c.levelName);
      const label =
        safeLevel && !safeTitle.toLowerCase().includes(safeLevel.toLowerCase())
          ? `${safeTitle} ${safeLevel}`
          : safeTitle;
      const hoursLabel = c.durationHours ? `${c.durationHours} horas en vivo` : "Clases en vivo";

      return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #D2D6DC;border-radius:14px;overflow:hidden;margin-bottom:14px;">
        <tr>
          <td style="padding:18px 20px 14px;border-bottom:1px solid #ECEEF2;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="middle">
                  <div style="font-family:${EMAIL_FONT_MONO};font-size:10px;font-weight:700;color:#0B63C5;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Pase de acceso</div>
                  <h2 style="margin:0;font-size:18px;font-weight:800;color:#111214;letter-spacing:-0.02em;line-height:1.25;">${label}</h2>
                </td>
                <td align="right" valign="middle" class="stack-col" style="text-align:right;white-space:nowrap;">
                  <span style="display:inline-block;background-color:#F4F5F7;border:1px solid #E4E6EB;color:#4B5058;font-size:11px;font-weight:600;padding:4px 9px;border-radius:6px;">
                    ${escapeHtml(hoursLabel)}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="stack-col" width="32%" valign="top" style="padding:14px 12px 14px 20px;">
                  <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Inicio</div>
                  <div style="font-size:13px;font-weight:700;color:#111214;">${escapeHtml(c.startDateShort)}</div>
                </td>
                <td class="stack-col border-l-reset" width="40%" valign="top" style="padding:14px 12px;border-left:1px solid #ECEEF2;">
                  <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Horario</div>
                  <div style="font-size:13px;font-weight:700;color:#111214;">${escapeHtml(c.days)}${c.timeShort && c.timeShort !== "Por confirmar" ? `, ${escapeHtml(c.timeShort)}` : ""}</div>
                  ${c.zoneLabel ? `<div style="font-size:11.5px;font-weight:600;color:#0B63C5;">${escapeHtml(c.zoneLabel)}</div>` : ""}
                </td>
                <td class="stack-col border-l-reset" width="28%" valign="top" style="padding:14px 20px 14px 12px;border-left:1px solid #ECEEF2;">
                  <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">Acceso</div>
                  <div style="font-size:13px;font-weight:700;color:#111214;">Zoom + Campus</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px 18px;border-top:1px solid #ECEEF2;background-color:#F9FAFB;">
            <table cellpadding="0" cellspacing="0" border="0" style="width:100%;">
              <tr>
                <td>
                  <a href="${SITE_URL}/comunidad" target="_blank" class="btn-full" style="display:inline-block;background-color:#111214;color:#FFFFFF;font-family:${EMAIL_FONT_SANS};font-size:13px;font-weight:700;padding:12px 18px;border-radius:8px;margin-right:8px;text-decoration:none;">
                    Entrar a mi cuenta en ProgramBI
                  </a>
                  ${
                    c.calendarUrl
                      ? `<a href="${escapeHtml(c.calendarUrl)}" target="_blank" class="btn-full" style="display:inline-block;background-color:#EFF6FF;border:1px solid #BFDBFE;color:#0B63C5;font-family:${EMAIL_FONT_SANS};font-size:13px;font-weight:700;padding:11px 15px;border-radius:8px;text-decoration:none;">
                          Agregar clase a Google Calendar
                        </a>`
                      : ""
                  }
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>`;
    })
    .join("");

  const receiptRowsHtml = courses
    .map(
      (c) => `<tr>
        <td style="padding:6px 0 10px;border-bottom:1px solid #ECEEF2;color:#111214;">${escapeHtml(c.title)} (${escapeHtml(c.levelName)})</td>
        <td align="right" style="padding:6px 0 10px;border-bottom:1px solid #ECEEF2;color:#111214;font-weight:600;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap;">${escapeHtml(c.formattedPrice)}</td>
      </tr>`
    )
    .join("");

  const waHref = `${EMAIL_WHATSAPP_BASE}?text=${encodeURIComponent(`Hola, tengo una consulta sobre mi inscripción ${orderId}`)}`;

  const bodyHtml = `
    <tr>
      <td class="pad-x" style="padding:26px 30px 24px;background-color:#F4F7FC;border-bottom:1px solid #DCE6F5;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="stack-col" valign="middle" style="padding-right:${hasTile ? "18px" : "0"};">
              <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0E7A4D;letter-spacing:0.07em;text-transform:uppercase;margin-bottom:8px;">
                Orden ${safeOrderId} &middot; ${safeCountry}
              </div>
              <h1 class="h1-title" style="margin:0 0 8px;font-size:26px;font-weight:800;color:#111214;letter-spacing:-0.03em;line-height:1.15;">
                Tu cupo está asegurado, ${firstName}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.55;color:#4B5058;">
                Recibimos tu pago en <strong style="color:#111214;font-weight:600;">${safeCurrency}</strong>. Aquí tienes tu pase de acceso y el comprobante oficial.
              </p>
            </td>
            ${calendarTileHtml}
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:24px 30px 8px;">
        ${accessCardsHtml}
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:0 30px 22px;">
        <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
          Qué sigue ahora
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="stack-col" width="31%" valign="top">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ECF8F2;border:1px solid #BBF7D0;border-radius:10px;">
                <tr>
                  <td style="padding:12px 13px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:700;color:#0E7A4D;margin-bottom:4px;">01 &middot; COMPLETADO</div>
                    <div style="font-size:12.5px;font-weight:700;color:#111214;margin-bottom:3px;">Cupo reservado</div>
                    <div style="font-size:11.5px;color:#4B5058;line-height:1.4;">Pago aprobado y lugar confirmado en la cohorte.</div>
                  </td>
                </tr>
              </table>
            </td>
            <td class="grid-spacer" width="3.5%">&nbsp;</td>
            <td class="stack-col stack-gap" width="31%" valign="top">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;">
                <tr>
                  <td style="padding:12px 13px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:700;color:#0B63C5;margin-bottom:4px;">02 &middot; PRÓXIMAS HORAS</div>
                    <div style="font-size:12.5px;font-weight:700;color:#111214;margin-bottom:3px;">Activación campus</div>
                    <div style="font-size:11.5px;color:#4B5058;line-height:1.4;">Habilitamos tu acceso y avisamos a tu correo inscrito.</div>
                  </td>
                </tr>
              </table>
            </td>
            <td class="grid-spacer" width="3.5%">&nbsp;</td>
            <td class="stack-col stack-gap" width="31%" valign="top">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7F8;border:1px solid #E4E6EB;border-radius:10px;">
                <tr>
                  <td style="padding:12px 13px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:700;color:#5F6670;margin-bottom:4px;">03 &middot; 1 H ANTES</div>
                    <div style="font-size:12.5px;font-weight:700;color:#111214;margin-bottom:3px;">Enlace de Zoom</div>
                    <div style="font-size:11.5px;color:#4B5058;line-height:1.4;">Recordatorio automático antes de cada clase + grabaciones.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:0 30px 22px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #DFE3EB;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#F7F7F8;padding:11px 18px;border-bottom:1px solid #E6E8EE;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.07em;text-transform:uppercase;">Comprobante de pago</td>
                  <td align="right" style="font-family:${EMAIL_FONT_MONO};font-size:11.5px;font-weight:700;color:#111214;text-align:right;">${safeOrderId}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 18px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px;">
                ${receiptRowsHtml}
                <tr>
                  <td style="padding:10px 0 6px;font-size:14px;font-weight:800;color:#111214;">Total pagado</td>
                  <td align="right" style="padding:10px 0 6px;font-size:18px;font-weight:800;color:#111214;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap;">${safeTotal}</td>
                </tr>
                ${
                  localReferenceNote
                    ? `<tr><td colspan="2" style="padding-bottom:6px;font-size:11.5px;color:#0B63C5;font-weight:600;">${escapeHtml(localReferenceNote)}</td></tr>`
                    : ""
                }
                <tr>
                  <td colspan="2" style="padding-top:6px;font-size:12px;color:#5F6670;line-height:1.5;">
                    Medio: <strong style="color:#4B5058;font-weight:600;">${safeMethod}</strong> &middot; Cuenta inscrita: <strong style="color:#4B5058;font-weight:600;">${safeEmail}</strong>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:16px 30px 22px;border-top:1px solid #E6E8EE;">
        <p style="margin:0;font-size:13px;color:#4B5058;line-height:1.55;">
          ¿Tienes alguna duda antes del inicio? Responde directamente a este correo o escríbenos por WhatsApp al
          <a href="${waHref}" target="_blank" style="color:#0B63C5;font-weight:600;text-decoration:none;">${EMAIL_WHATSAPP_NUMBER}</a>.
        </p>
      </td>
    </tr>
  `;

  return wrapAtelierEmail({
    title: "Inscripción confirmada | ProgramBI",
    preheader,
    barColor: "#16A34A",
    rightLabel: "Pago confirmado",
    isConfirmed: true,
    bodyHtml,
  });
}
