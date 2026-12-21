/**
 * B2B Enterprise Email Template — v2 Editorial Atelier.
 * Incluye dossier ejecutivo con los datos reales del formulario, SLA <24 h hábiles,
 * grid 01-04 del estándar corporativo y firma real de Manuel Oliva.
 */

import { escapeHtml } from "@/lib/security/escape";
import {
  EMAIL_FONT_MONO,
  EMAIL_WHATSAPP_BASE,
  renderManuelSignature,
  wrapAtelierEmail,
} from "./atelier-layout";

export interface EnterpriseEmailOptions {
  courses?: string[];
  employeeCount?: string;
}

export function buildEnterpriseEmailHtml(
  nombre: string,
  empresa: string,
  options?: EnterpriseEmailOptions
): string {
  const safeNombre = escapeHtml(nombre.trim() || "Hola");
  const safeEmpresa = escapeHtml((empresa || "").trim());
  const programsText =
    options?.courses && options.courses.filter(Boolean).length > 0
      ? options.courses.filter(Boolean).join(", ")
      : "A definir en diagnóstico";
  const teamText =
    options?.employeeCount && String(options.employeeCount).trim()
      ? /\D/.test(String(options.employeeCount).trim())
        ? String(options.employeeCount).trim()
        : `${String(options.employeeCount).trim()} personas`
      : "A definir";

  const heroTitle = safeEmpresa
    ? `Propuesta corporativa para ${safeEmpresa}`
    : "Propuesta de capacitación corporativa";

  const waHref = `${EMAIL_WHATSAPP_BASE}?text=${encodeURIComponent(
    `Hola, solicité una propuesta de capacitación${empresa ? ` para ${empresa}` : ""}`
  )}`;

  const preheader = `Resumen: ${programsText} (${teamText}). Respuesta de dirección académica en menos de 24 h hábiles.`;

  const bodyHtml = `
    <tr>
      <td class="pad-x" style="padding:28px 30px 24px;background-color:#F7F7F8;border-bottom:1px solid #E6E8EE;">
        <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:8px;">
          Solicitud recibida &middot; Respuesta en menos de 24 h hábiles
        </div>
        <h1 class="h1-title" style="margin:0 0 10px;font-size:26px;font-weight:800;color:#111214;letter-spacing:-0.03em;line-height:1.15;">
          ${heroTitle}
        </h1>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#4B5058;">
          Hola ${safeNombre}, un director académico revisará los requerimientos de tu equipo y te enviará una propuesta técnico-económica a medida.
        </p>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:24px 30px 20px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #111214;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#111214;padding:11px 18px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#FFFFFF;letter-spacing:0.08em;text-transform:uppercase;">Resumen de tu solicitud</td>
                  <td align="right" style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:600;color:#93C5FD;text-align:right;">REF B2B-${new Date().getFullYear()}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FFFFFF;padding:0;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="stack-col" width="34%" valign="top" style="padding:16px 12px 16px 18px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:4px;">Empresa</div>
                    <div style="font-size:13.5px;font-weight:700;color:#111214;line-height:1.3;">${safeEmpresa || "Tu organización"}</div>
                  </td>
                  <td class="stack-col border-l-reset" width="40%" valign="top" style="padding:16px 12px;border-left:1px solid #E6E8EE;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:4px;">Programas de interés</div>
                    <div style="font-size:13.5px;font-weight:700;color:#111214;line-height:1.3;">${escapeHtml(programsText)}</div>
                  </td>
                  <td class="stack-col border-l-reset" width="26%" valign="top" style="padding:16px 18px 16px 12px;border-left:1px solid #E6E8EE;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:9.5px;font-weight:600;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:4px;">Equipo</div>
                    <div style="font-size:13.5px;font-weight:700;color:#111214;font-variant-numeric:tabular-nums;">${escapeHtml(teamText)}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:0 30px 24px;">
        <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#5F6670;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
          Qué incluye nuestra modalidad empresas
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="stack-col" width="48%" valign="top" style="padding-bottom:10px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E4E6EB;border-radius:10px;">
                <tr>
                  <td style="padding:14px 15px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;margin-bottom:3px;">01</div>
                    <div style="font-size:13px;font-weight:700;color:#111214;margin-bottom:2px;">Temario a medida</div>
                    <div style="font-size:12px;color:#4B5058;line-height:1.45;">Casos y ejercicios adaptados a los procesos reales de tu industria.</div>
                  </td>
                </tr>
              </table>
            </td>
            <td class="grid-spacer" width="4%">&nbsp;</td>
            <td class="stack-col" width="48%" valign="top" style="padding-bottom:10px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E4E6EB;border-radius:10px;">
                <tr>
                  <td style="padding:14px 15px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;margin-bottom:3px;">02</div>
                    <div style="font-size:13px;font-weight:700;color:#111214;margin-bottom:2px;">Zoom en vivo o presencial</div>
                    <div style="font-size:12px;color:#4B5058;line-height:1.45;">Ejecución flexible en tus oficinas o formato remoto sincrónico.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="stack-col" width="48%" valign="top">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E4E6EB;border-radius:10px;">
                <tr>
                  <td style="padding:14px 15px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;margin-bottom:3px;">03</div>
                    <div style="font-size:13px;font-weight:700;color:#111214;margin-bottom:2px;">Reportes y certificaciones</div>
                    <div style="font-size:12px;color:#4B5058;line-height:1.45;">Seguimiento de asistencia, avance y diplomas verificables.</div>
                  </td>
                </tr>
              </table>
            </td>
            <td class="grid-spacer" width="4%">&nbsp;</td>
            <td class="stack-col stack-gap" width="48%" valign="top">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E4E6EB;border-radius:10px;">
                <tr>
                  <td style="padding:14px 15px;">
                    <div style="font-family:${EMAIL_FONT_MONO};font-size:10.5px;font-weight:700;color:#0B63C5;margin-bottom:3px;">04</div>
                    <div style="font-size:13px;font-weight:700;color:#111214;margin-bottom:2px;">Datos reales corporativos</div>
                    <div style="font-size:12px;color:#4B5058;line-height:1.45;">Práctica conectando fuentes como SAP, SQL Server y APIs.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:14px 30px;background-color:#F5F4F0;border-top:1px solid #EAE8E2;border-bottom:1px solid #EAE8E2;font-size:12.5px;color:#4B5058;line-height:1.55;">
        Más de 5.000 profesionales capacitados en <strong style="color:#111214;font-weight:600;">AngloAmerican, Deloitte, Cencosud, SQM, BCI, Copec, Tottus y BASF</strong>.
      </td>
    </tr>

    <tr>
      <td class="pad-x" style="padding:22px 30px 26px;">
        <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
          <tr>
            <td style="background-color:#111214;border-radius:8px;">
              <a href="${waHref}" target="_blank" style="display:inline-block;padding:12px 22px;font-size:13.5px;font-weight:700;color:#FFFFFF;text-decoration:none;">
                Coordinar reunión por WhatsApp
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:0;font-size:13px;color:#4B5058;line-height:1.5;">
          O responde directamente este correo con fechas tentativas o contexto adicional.
        </p>
        ${renderManuelSignature()}
      </td>
    </tr>
  `;

  return wrapAtelierEmail({
    title: "Capacitación Corporativa | ProgramBI",
    preheader,
    barColor: "#111214",
    rightLabel: "División Empresas · Propuesta B2B",
    bodyHtml,
  });
}
