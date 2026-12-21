/**
 * Sistema compartido Editorial Atelier para correos transaccionales de ProgramBI.
 * Diseno basado en tablas puras (compatible con Outlook Desktop, Gmail y Apple Mail),
 * sin flexbox, sin emojis y sin guiones largos.
 */

import { SITE_URL } from "@/lib/seo";
import { escapeHtml } from "@/lib/security/escape";
import { desfaseMinutos } from "@/lib/paises/horarios";

export const EMAIL_FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const EMAIL_FONT_MONO =
  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export const EMAIL_LOGO_URL = `${SITE_URL}/images/logo.png`;
export const EMAIL_MANUEL_PHOTO_URL = `${SITE_URL}/images/email/manuel-oliva.jpg`;
export const EMAIL_WHATSAPP_NUMBER = "+56 9 3540 9699";
export const EMAIL_WHATSAPP_BASE = "https://wa.me/56935409699";
export const EMAIL_CONTACT_ADDRESS = "contacto@programbi.cl";

export const EMAIL_MENTOR_JPG: Record<string, string> = {
  "Manuel Oliva": `${SITE_URL}/images/email/manuel-oliva.jpg`,
  "Emanuel Berrocal": `${SITE_URL}/images/email/emanuel-berrocal.jpg`,
  "Rodrigo Vega": `${SITE_URL}/images/email/rodrigo-vega.jpg`,
};

export interface AtelierEmailShellParams {
  title: string;
  preheader: string;
  barColor: string;
  rightLabel: string;
  isConfirmed?: boolean;
  bodyHtml: string;
  catalogUrl?: string;
}

export function wrapAtelierEmail(params: AtelierEmailShellParams): string {
  const {
    title,
    preheader,
    barColor,
    rightLabel,
    isConfirmed = false,
    bodyHtml,
    catalogUrl = `${SITE_URL}/cursos`,
  } = params;
  const year = new Date().getFullYear();

  const rightHtml = isConfirmed
    ? `<table cellpadding="0" cellspacing="0" border="0" align="right" style="margin-left:auto;border-collapse:collapse;">
        <tr>
          <td valign="middle" style="background-color:#ECF8F2;border:1px solid #BBF7D0;border-radius:6px;padding:4px 9px;font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0E7A4D;letter-spacing:0.06em;text-transform:uppercase;white-space:nowrap;">
            ${escapeHtml(rightLabel)}
          </td>
        </tr>
      </table>`
    : `<span style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:600;color:#5F6670;letter-spacing:0.07em;text-transform:uppercase;white-space:nowrap;">${escapeHtml(rightLabel)}</span>`;

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="es">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0; mso-table-rspace: 0; border-collapse: collapse; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; display: block; }
    a { text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: #F4F5F7; font-family: ${EMAIL_FONT_SANS}; color: #111214; }
    h1, h2, h3, h4, p { margin: 0; padding: 0; }
    @media screen and (max-width: 620px) {
      .outer { padding: 12px 8px !important; }
      .card { border-radius: 14px !important; }
      .pad-x { padding-left: 20px !important; padding-right: 20px !important; }
      .stack-col { display: block !important; width: 100% !important; text-align: left !important; padding-left: 0 !important; padding-right: 0 !important; box-sizing: border-box !important; }
      .stack-gap { padding-top: 14px !important; }
      .btn-full { display: block !important; width: 100% !important; text-align: center !important; margin-right: 0 !important; margin-bottom: 8px !important; box-sizing: border-box !important; }
      .grid-spacer { display: none !important; width: 0 !important; height: 0 !important; }
      .border-l-reset { border-left: none !important; border-top: 1px solid #E6E8EE !important; padding-top: 12px !important; padding-bottom: 12px !important; }
      .h1-title { font-size: 22px !important; line-height: 1.2 !important; }
      .price-hero { font-size: 28px !important; }
      .mentor-cell { display: block !important; width: 100% !important; padding: 0 0 12px 0 !important; }
      .cal-wrap { padding-top: 14px !important; text-align: left !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F4F5F7;">
  <div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#F4F5F7;opacity:0;">
    ${escapeHtml(preheader)}
  </div>
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F5F7;">
    <tr>
      <td align="center" class="outer" style="padding:28px 14px 44px;">
        <table width="600" cellpadding="0" cellspacing="0" border="0" class="card" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #DFE3EB;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:${barColor};height:4px;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="pad-x" style="padding:20px 30px;background-color:#FFFFFF;border-bottom:1px solid #E6E8EE;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <a href="${SITE_URL}" target="_blank" style="display:inline-block;text-decoration:none;">
                      <img src="${EMAIL_LOGO_URL}" width="132" alt="ProgramBI" style="width:132px;max-width:100%;height:auto;border:0;display:block;" />
                    </a>
                  </td>
                  <td align="right" valign="middle" style="text-align:right;">
                    ${rightHtml}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ${bodyHtml}
          <tr>
            <td class="pad-x" style="padding:18px 30px 22px;background-color:#F7F7F8;border-top:1px solid #E6E8EE;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="stack-col" style="font-family:${EMAIL_FONT_SANS};font-size:12px;color:#5F6670;line-height:1.6;">
                    <a href="${SITE_URL}" target="_blank" style="color:#111214;font-weight:700;text-decoration:none;">programbi.com</a>
                    &nbsp;&middot;&nbsp;
                    <a href="${escapeHtml(catalogUrl)}" target="_blank" style="color:#4B5058;text-decoration:none;">Cursos</a>
                    &nbsp;&middot;&nbsp;
                    <a href="${SITE_URL}/empresas" target="_blank" style="color:#4B5058;text-decoration:none;">Empresas</a>
                    &nbsp;&middot;&nbsp;
                    <a href="mailto:${EMAIL_CONTACT_ADDRESS}" style="color:#4B5058;text-decoration:none;">${EMAIL_CONTACT_ADDRESS}</a>
                  </td>
                  <td class="stack-col stack-gap" align="right" style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;color:#5F6670;text-align:right;white-space:nowrap;">
                    &copy; ${year} ProgramBI
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderManuelSignature(): string {
  return `<table cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;border-collapse:collapse;">
    <tr>
      <td valign="middle" style="padding-right:12px;width:44px;">
        <img src="${EMAIL_MANUEL_PHOTO_URL}" width="44" height="44" alt="Manuel Oliva" style="width:44px;height:44px;border-radius:9999px;object-fit:cover;border:1px solid #D2D6DC;display:block;" />
      </td>
      <td valign="middle" style="font-family:${EMAIL_FONT_SANS};">
        <div style="font-size:13.5px;font-weight:700;color:#111214;line-height:1.3;">Manuel Oliva</div>
        <div style="font-size:12px;color:#4B5058;line-height:1.4;">Director Académico · ProgramBI</div>
        <div style="font-size:12px;color:#5F6670;line-height:1.4;">
          <a href="${EMAIL_WHATSAPP_BASE}" target="_blank" style="color:#0B63C5;font-weight:600;text-decoration:none;">${EMAIL_WHATSAPP_NUMBER}</a>
          &nbsp;&middot;&nbsp;
          <a href="mailto:${EMAIL_CONTACT_ADDRESS}" style="color:#4B5058;text-decoration:none;">${EMAIL_CONTACT_ADDRESS}</a>
        </div>
      </td>
    </tr>
  </table>`;
}

function toGCalUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`;
}

function wallClockChileToUtc(dateKey: string, timeHHMM: string): Date | null {
  const dMatch = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const tMatch = timeHHMM.match(/(\d{1,2}):(\d{2})/);
  if (!dMatch || !tMatch) return null;
  const year = parseInt(dMatch[1], 10);
  const month = parseInt(dMatch[2], 10);
  const day = parseInt(dMatch[3], 10);
  const hour = parseInt(tMatch[1], 10);
  const minute = parseInt(tMatch[2], 10);
  const base = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utc = base;
  for (let i = 0; i < 2; i++) {
    utc = base - desfaseMinutos(new Date(utc), "America/Santiago") * 60000;
  }
  return new Date(utc);
}

/**
 * Construye un enlace directo de Google Calendar para la primera clase en vivo,
 * interpretando la hora base en America/Santiago y convirtiendo a UTC real.
 */
export function buildGoogleCalendarUrl(params: {
  title: string;
  startDate: string;
  scheduleTime: string;
  details?: string;
}): string | null {
  const dateMatch = (params.startDate || "").trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (!dateMatch) return null;
  const times = (params.scheduleTime || "").match(/\d{1,2}:\d{2}/g);
  if (!times || times.length === 0) return null;

  const startUtc = wallClockChileToUtc(dateMatch[1], times[0]);
  if (!startUtc || Number.isNaN(startUtc.getTime())) return null;
  const endUtc = times[1]
    ? wallClockChileToUtc(dateMatch[1], times[1])
    : new Date(startUtc.getTime() + 2 * 60 * 60 * 1000);
  if (!endUtc || Number.isNaN(endUtc.getTime())) return null;

  const qs = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title,
    dates: `${toGCalUtcStamp(startUtc)}/${toGCalUtcStamp(endUtc)}`,
    details:
      params.details ||
      "Clase en vivo vía Zoom. El enlace llega a tu correo 1 hora antes de comenzar.",
  });
  return `https://calendar.google.com/calendar/render?${qs.toString()}`;
}
