/**
 * Amazon SES Integration — ProgramBI
 * Módulo central para todos los correos transaccionales de la plataforma.
 * Usa SMTP vía nodemailer conectado a Amazon SES.
 *
 * Tipos de email soportados:
 *  1. Cotización individual (confirmación al lead)
 *  2. Notificación empresa (ventas recibe el lead de empresa)
 *  3. Notificación nuevo contacto (equipo interno)
 *  4. Avisar próxima fecha de curso (notify me)
 *  5. Confirmación de pago / inscripción
 *  6. Bienvenida a membresía
 */

import nodemailer from "nodemailer";
import { buildQuoteEmailHtml } from "./quote-template";
import { buildPaymentConfirmationEmailHtml, type PaymentEmailCourseItem } from "./payment-template";
import { buildGoogleCalendarUrl, EMAIL_LOGO_URL } from "./atelier-layout";
import {
  buildQuoteModel,
  isUpcomingScheduleDate,
  paisDeCotizacion,
  scheduleDateKey,
  type PriceOverrideRow,
  type PromotionRow,
  type ScheduleRow,
} from "./quote-data";
import { getPais, normalizarPais } from "@/config/paises";
import { rutaLocal } from "@/lib/paises/rutas";
import { SITE_URL } from "@/lib/seo";
import { buildEnterpriseEmailHtml } from "./enterprise-template";
import { convertSchedule, staticSchedules, formatScheduleDate } from "../data/course-schedules";
import { getCourseBySlug } from "../data/courses";
import { zonaDe } from "@/lib/paises/horarios";
import { precioCurso } from "@/lib/paises/precios";
import { montoConCodigo } from "@/lib/paises/detalle-curso";
import { createAdminClient } from "../supabase/server";

// ─── Config ────────────────────────────────────────────────────────────────────
const SMTP_HOST = process.env.SES_SMTP_HOST || "email-smtp.us-east-1.amazonaws.com";
const SMTP_PORT = parseInt(process.env.SES_SMTP_PORT || "465", 10);
const SMTP_USER = process.env.SES_SMTP_USER!;
const SMTP_PASS = process.env.SES_SMTP_PASS!;
const FROM_EMAIL = process.env.SES_FROM_EMAIL || "noreply@programbi.com";
const FROM_NAME = process.env.SES_FROM_NAME || "ProgramBI";
const ADMIN_EMAIL = process.env.SES_ADMIN_EMAIL || "contacto@programbi.cl";
const LEAD_NOTIFY_EMAIL = "moliva@programbi.cl";
const COURSE_FORM_EMAIL = "molivaromero@gmail.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getTransporter() {
  if (!SMTP_USER || !SMTP_PASS) {
    throw new Error("SES_SMTP_USER y SES_SMTP_PASS deben estar configuradas en las variables de entorno.");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
function formatCLP(price: number) {
  return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(price);
}

function fromAddress() {
  return `"${FROM_NAME}" <${FROM_EMAIL}>`;
}

/** Cohorte del mail de inscripción: la fecha elegida, o la próxima del mismo nivel que aún no empieza. */
function scheduleForEnrollment(
  activeSchedules: ScheduleRow[],
  slug: string | undefined,
  levelName: string,
  selectedStartDate?: string | null
): ScheduleRow | null {
  if (!slug) return null;
  const selectedKey = selectedStartDate ? scheduleDateKey(selectedStartDate) : null;
  const sameLevel = (row: ScheduleRow) =>
    row.course_slug === slug && row.level_name === levelName && row.is_active !== false;

  if (selectedKey) {
    const chosen = [...activeSchedules, ...(staticSchedules as ScheduleRow[])].find(
      (row) => sameLevel(row) && scheduleDateKey(row.start_date) === selectedKey
    );
    if (chosen) return chosen;
  }

  const upcoming = activeSchedules
    .filter((row) => sameLevel(row) && isUpcomingScheduleDate(row.start_date))
    .sort((a, b) => (scheduleDateKey(a.start_date) || "").localeCompare(scheduleDateKey(b.start_date) || ""));
  if (upcoming[0]) return upcoming[0];

  const fallback = (staticSchedules as ScheduleRow[])
    .filter((row) => sameLevel(row) && isUpcomingScheduleDate(row.start_date))
    .sort((a, b) => (scheduleDateKey(a.start_date) || "").localeCompare(scheduleDateKey(b.start_date) || ""));
  return fallback[0] || null;
}

async function sendEmail(params: {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: fromAddress(),
    to: params.toName ? `"${params.toName}" <${params.to}>` : params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
    replyTo: params.replyTo,
  });
}

export const sendTransactionalEmail = sendEmail;

// ─── Base HTML template — ProgramBI 2.0 Paper & Ink ───────────────────────────
function wrapHtml(title: string, content: string) {
  return /* html */ `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="es">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0; mso-table-rspace: 0; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: #F3F3F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    h1, h2, h3, p { margin: 0; padding: 0; }
    @media screen and (max-width: 620px) {
      .outer { padding: 12px 8px !important; }
      .card { border-radius: 16px !important; }
      .mp { padding-left: 20px !important; padding-right: 20px !important; }
      .ms { display: block !important; width: 100% !important; text-align: left !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F3F3F0;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F3F3F0;">
    <tr><td align="center" style="padding:36px 16px 50px;" class="outer">
      <table width="600" cellpadding="0" cellspacing="0" border="0" class="card" style="background-color:#FFFFFF;border:1px solid #E5E5E0;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(23,23,22,0.04);max-width:600px;width:100%;">

        <!-- HEADER -->
        <tr>
          <td style="background-color:#FFFFFF;padding:32px 40px 24px;text-align:center;border-bottom:1px solid #EAEAE6;" class="mp">
            <a href="https://www.programbi.com" target="_blank" style="text-decoration:none;display:inline-block;">
              <img src="${EMAIL_LOGO_URL}" width="150" alt="ProgramBI" style="display:inline-block;width:150px;max-width:100%;border:0;"/>
            </a>
            <div style="margin-top:10px;">
              <span style="display:inline-block;background-color:#EBEBE6;color:#5F5E59;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;padding:4px 12px;border-radius:9999px;">
                Formación en Datos
              </span>
            </div>
          </td>
        </tr>

        <!-- CONTENT -->
        <tr>
          <td style="padding:36px 40px 32px;" class="mp">
            ${content}
          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="padding:24px 40px;border-top:1px solid #EAEAE6;background-color:#F7F7F4;" class="mp">
            <p style="margin:0;font-size:11px;color:#8C8B85;text-align:center;line-height:1.6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
              © ${new Date().getFullYear()} ProgramBI — Todos los derechos reservados<br/>
              <a href="https://www.programbi.com" style="color:#171716;text-decoration:none;font-weight:700;">programbi.com</a> · 
              <a href="mailto:${ADMIN_EMAIL}" style="color:#171716;text-decoration:none;font-weight:700;">${ADMIN_EMAIL}</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ─── Email 1: Cotización Individual (al lead) ────────────────────────────────
export async function sendQuoteConfirmationToLead(params: {
  name: string;
  email: string;
  courses: string[];
  message?: string;
  pais?: string | null;
}) {
  const { name, email, courses: leadSelectedCourses } = params;
  const pais = paisDeCotizacion(params.pais);
  const firstName = name.split(" ")[0] || name;

  let schedules: ScheduleRow[] = [];
  let promotions: PromotionRow[] = [];
  let priceOverrides: PriceOverrideRow[] = [];

  try {
    const supabase = createAdminClient();
    const [schRes, promoRes, overRes] = await Promise.all([
      supabase
        .from("course_schedules")
        .select("course_slug, level_name, start_date, schedule_days, schedule_time, is_active")
        .eq("is_active", true)
        .neq("course_slug", "comunidad")
        .order("start_date", { ascending: true }),
      supabase.from("promotions").select("*").eq("is_active", true),
      supabase.from("price_overrides").select("*"),
    ]);

    if (schRes.error) console.error("Cotización: no se pudieron leer las fechas:", schRes.error.message);
    if (schRes.data) schedules = schRes.data as ScheduleRow[];
    if (promoRes.error) console.error("Cotización: no se pudieron leer las promos:", promoRes.error.message);
    if (promoRes.data) {
      const now = new Date().toISOString();
      promotions = (promoRes.data as PromotionRow[]).filter((p) => !p.valid_until || p.valid_until > now);
    }
    if (overRes.error) console.error("Cotización: no se pudieron leer los precios:", overRes.error.message);
    if (overRes.data) priceOverrides = overRes.data as PriceOverrideRow[];
  } catch (err) {
    console.error("Error al obtener datos dinámicos de Supabase para el email de cotización:", err);
  }

  const { selected, related, pack } = buildQuoteModel(
    leadSelectedCourses,
    schedules,
    promotions,
    priceOverrides,
    pais
  );

  const html = buildQuoteEmailHtml(
    firstName,
    selected,
    related,
    pack,
    `${SITE_URL}${rutaLocal(pais, "/cursos")}`,
    pais
  );
  const featured = selected[0];
  const paisNombre = getPais(pais).nombre;
  const subject = featured
    ? `Tu cotización de ${featured.title} (${paisNombre}) · ${featured.finalPrice}`
    : `Tu cotización ProgramBI (${paisNombre})`;

  const priceLines = selected
    .map((c) => {
      const price = c.hasDiscount
        ? `${c.finalPrice} (antes ${c.originalPrice})`
        : c.finalPrice;
      const dates = c.startDateLines?.length
        ? `${c.startDate}. ${c.startDateLines.join(". ")}`
        : c.startDate;
      return `${c.title}: ${price}. Inicio: ${dates}`;
    })
    .join(". ");

  // Versión texto plano: temario, precios y equipo docente del primer curso.
  const brochureUrl = featured?.brochureUrl;
  const highlights = featured?.highlights?.slice(0, 3) ?? [];
  const equipoDocente = (featured?.instructors ?? []).map((profesor) => profesor.name).join(", ");

  const textBody = [
    `Hola ${firstName}, aquí está tu cotización de ProgramBI.`,
    `${priceLines}.`,
    brochureUrl ? `Temario y precios (PDF): ${brochureUrl}` : "",
    highlights.length > 0 ? `Lo que aprenderás: ${highlights.join("; ")}.` : "",
    equipoDocente ? `Equipo docente: ${equipoDocente}.` : "",
    "Puedes inscribirte en programbi.com/pago o escribirnos al +56 9 3540 9699.",
  ]
    .filter(Boolean)
    .join(" ");

  await sendEmail({
    to: email,
    toName: name,
    subject,
    html,
    text: textBody,
    replyTo: ADMIN_EMAIL,
  });
}



// ─── Email 2: Notificación interna — Nueva cotización ─────────────────────────
export async function sendNewLeadNotificationToAdmin(params: {
  name: string;
  email: string;
  phone?: string;
  courses: string[];
  message?: string;
  leadType?: string;
  company?: string;
  position?: string;
  employeeCount?: string;
  pais?: string | null;
  /** Ficha donde se envió el formulario. Si viene, el aviso también sale al correo personal. */
  sourceCourse?: string | null;
}) {
  const { name, email, phone, courses, message, leadType, company, position, employeeCount } = params;
  const paisNombre = getPais(paisDeCotizacion(params.pais)).nombre;
  const courseName = (params.sourceCourse || courses[0] || "").trim();
  const fromCourseForm =
    (leadType === "personal" || leadType === "empresa") && Boolean(params.sourceCourse?.trim());

  const isEnterprise = leadType === "enterprise" || leadType === "empresa";
  const courseList = courses.map(c => `<li style="padding:4px 0;font-size:13.5px;color:#171716;">${escapeHtml(c)}</li>`).join("");
  const timestamp = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : "";
  const safeCompany = company ? escapeHtml(company) : "";
  const safePosition = position ? escapeHtml(position) : "";
  const safeEmployeeCount = employeeCount ? escapeHtml(employeeCount) : "";
  const safeMessage = message ? escapeHtml(message) : "";

  const html = wrapHtml("Nuevo Contacto | ProgramBI", `
    <div style="display:inline-block;background:${isEnterprise ? "#FEF3C7" : "#EBEBE6"};color:${isEnterprise ? "#92400E" : "#171716"};font-size:10.5px;font-weight:800;padding:4px 12px;border-radius:9999px;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
      ${isEnterprise ? "Lead Empresa" : "Lead Individual"}
    </div>
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:900;color:#171716;letter-spacing:-0.5px;">Nuevo contacto: ${safeName}</h1>
    <p style="margin:0 0 20px;font-size:12px;color:#8C8B85;">Recibido el ${timestamp}</p>
    ${fromCourseForm && courseName ? `
    <div style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:16px 20px;margin-bottom:16px;">
      <div style="font-size:10px;font-weight:800;color:#8C8B85;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:6px;">Curso del formulario</div>
      <p style="margin:0;font-size:18px;font-weight:800;color:#171716;">${escapeHtml(courseName)}</p>
      <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#5F5E59;">${safeName} llenó el formulario en este curso y le interesa.</p>
    </div>` : ""}

    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      <tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;width:130px;">Nombre</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${safeName}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">País</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${escapeHtml(paisNombre)}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">Email</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:600;"><a href="mailto:${safeEmail}" style="color:#171716;text-decoration:underline;">${safeEmail}</a></td></tr>
      ${phone ? `<tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">WhatsApp</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;"><a href="https://wa.me/${phone.replace(/[^0-9]/g, "")}" style="color:#166534;text-decoration:none;">${safePhone}</a></td></tr>` : ""}
      ${isEnterprise && company ? `<tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">Empresa</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${safeCompany}</td></tr>` : ""}
      ${isEnterprise && position ? `<tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">Cargo</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${safePosition}</td></tr>` : ""}
      ${isEnterprise && employeeCount ? `<tr><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">Colaboradores</td><td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${safeEmployeeCount}</td></tr>` : ""}
    </table>

    <div style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:16px 20px;margin-bottom:16px;">
      <div style="font-size:10px;font-weight:800;color:#8C8B85;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:8px;">Programas de Interés</div>
      <ul style="margin:0;padding-left:18px;">${courseList || "<li>No especificado</li>"}</ul>
    </div>

    ${message ? `<div style="background-color:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:16px 20px;margin-bottom:16px;"><div style="font-size:10px;font-weight:800;color:#92400E;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Mensaje del Usuario</div><p style="margin:0;font-size:13.5px;color:#78350F;line-height:1.5;">${safeMessage}</p></div>` : ""}

    <div style="margin-top:24px;">
      <table cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding-right:10px;">
            <a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Cotización ProgramBI - ${name}`)}" 
               style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;">
              Responder Email
            </a>
          </td>
          ${phone ? `<td>
            <a href="https://wa.me/${phone.replace(/[^0-9]/g, "")}" 
               style="display:inline-block;background-color:#F7F7F4;border:1px solid #D4D4D0;color:#171716;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;">
              WhatsApp
            </a>
          </td>` : ""}
        </tr>
      </table>
    </div>
  `);

  const subject = fromCourseForm && courseName
    ? `Le interesa ${courseName}: ${name}`
    : `🚨 Nuevo contacto ${isEnterprise ? "empresarial" : ""}: ${name} — ${courses[0] || "General"}`;
  const text = fromCourseForm && courseName
    ? `${name} llenó el formulario del curso ${courseName} y le interesa. ${email}${phone ? ` | ${phone}` : ""} | País: ${paisNombre}${message ? ` | Msg: ${message}` : ""}`
    : `Nuevo contacto: ${name} | ${email}${phone ? ` | ${phone}` : ""} | País: ${paisNombre} | Cursos: ${courses.join(", ")}${message ? ` | Msg: ${message}` : ""}`;

  const transporter = getTransporter();
  await transporter.sendMail({
    from: fromAddress(),
    to: fromCourseForm ? [LEAD_NOTIFY_EMAIL, COURSE_FORM_EMAIL] : LEAD_NOTIFY_EMAIL,
    subject,
    html,
    text,
    replyTo: email,
  });
}

// ─── Email 2b: Notificación — Nuevo miembro registrado ────────────────────────
export async function sendNewMemberNotification(params: {
  name: string;
  email: string;
  phone?: string;
}) {
  const { name, email, phone } = params;
  const timestamp = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });

  const html = wrapHtml("🎉 Nuevo Miembro — ProgramBI", `
    <div style="text-align:center;padding:12px 0 20px;">
      <div style="display:inline-block;background-color:#DCFCE7;color:#166534;font-size:10.5px;font-weight:800;padding:4px 12px;border-radius:9999px;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">
        Nuevo Registro en Campus
      </div>
      <h1 style="margin:4px 0;font-size:24px;font-weight:900;color:#171716;letter-spacing:-0.5px;">¡Se registró ${name}!</h1>
      <p style="margin:0;font-size:12px;color:#8C8B85;">${timestamp}</p>
    </div>

    <table style="width:100%;border-collapse:collapse;margin:16px 0 24px;">
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;width:120px;">Nombre</td>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;color:#171716;">${name}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">Email</td>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:600;">
          <a href="mailto:${email}" style="color:#171716;text-decoration:underline;">${email}</a>
        </td>
      </tr>
      ${phone ? `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:13px;color:#5F5E59;">WhatsApp</td>
        <td style="padding:10px 0;border-bottom:1px solid #EAEAE6;font-size:14px;font-weight:700;">
          <a href="https://wa.me/${phone.replace(/[^0-9]/g, "")}" style="color:#166534;text-decoration:none;">${phone}</a>
        </td>
      </tr>` : ""}
    </table>

    <div style="text-align:center;">
      <a href="mailto:${email}?subject=Bienvenido a ProgramBI — ${encodeURIComponent(name)}" 
         style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        📧 Enviar bienvenida personalizada →
      </a>
    </div>
  `);

  const transporter = getTransporter();
  await transporter.sendMail({
    from: fromAddress(),
    to: "moliva@programbi.cl",
    subject: `🎉 Nuevo miembro registrado: ${name}`,
    html,
    text: `Nuevo miembro: ${name} | ${email}${phone ? ` | ${phone}` : ""}`,
    replyTo: email,
  });
}

export async function sendEnterpriseQuoteToLead(params: {
  name: string;
  email: string;
  company: string;
  courses: string[];
  employeeCount?: string;
}) {
  const { name, email, company, courses, employeeCount } = params;
  const firstName = name.split(" ")[0] || name;

  const html = buildEnterpriseEmailHtml(firstName, company, {
    courses,
    employeeCount,
  });

  await sendEmail({
    to: email,
    toName: name,
    subject: company
      ? `Solicitud recibida: capacitación para ${company}`
      : "Solicitud recibida: capacitación corporativa ProgramBI",
    html,
    text: `Hola ${firstName}, recibimos tu solicitud de capacitación corporativa${company ? ` desde ${company}` : ""}. Programas: ${courses.join(", ") || "Por definir"}${employeeCount ? ` | Equipo: ${employeeCount}` : ""}. Te responderemos en menos de 24 horas hábiles.`,
    replyTo: ADMIN_EMAIL,
  });
}

// ─── Email 4: Avísame cuando haya fecha disponible ────────────────────────────
export async function sendNotifyMeConfirmation(params: {
  name: string;
  email: string;
  courseName: string;
  levelName?: string;
}) {
  const { name, email, courseName, levelName } = params;

  const html = wrapHtml("Te avisamos cuando haya fecha — ProgramBI", `
    <div style="text-align:center;padding:12px 0 20px;">
      <div style="display:inline-block;background-color:#EBEBE6;color:#171716;font-size:10.5px;font-weight:800;padding:4px 12px;border-radius:9999px;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">
        🔔 Lista de Espera Confirmada
      </div>
      <h1 style="margin:4px 0;font-size:24px;font-weight:900;color:#171716;letter-spacing:-0.5px;">¡Ya estás en lista!</h1>
      <p style="margin:0;font-size:14px;color:#5F5E59;">Te avisaremos a este correo de inmediato en cuanto abramos cupos.</p>
    </div>

    <div style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:14px;padding:20px 24px;margin:20px 0 24px;text-align:center;">
      <div style="font-size:10.5px;font-weight:800;color:#8C8B85;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:6px;">Esperando apertura de</div>
      <div style="font-size:19px;font-weight:900;color:#171716;">${courseName}</div>
      ${levelName ? `<div style="font-size:12.5px;color:#5F5E59;margin-top:4px;font-weight:600;">Nivel: ${levelName}</div>` : ""}
    </div>

    <p style="font-size:13.5px;color:#5F5E59;line-height:1.6;text-align:center;margin:0 0 24px;">
      Mientras tanto, puedes explorar todos los programas y cursos con fechas activas en nuestra plataforma.
    </p>

    <div style="text-align:center;">
      <a href="https://www.programbi.com/cursos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:9999px;letter-spacing:0.2px;">
        Explorar catálogo de cursos →
      </a>
    </div>
  `);

  await sendEmail({
    to: email,
    toName: name || "Estudiante",
    subject: `🔔 Te avisaremos cuando se abra ${courseName} — ProgramBI`,
    html,
    text: `Hola${name ? ` ${name}` : ""}, ya te registramos para recibir aviso cuando se abra ${courseName}${levelName ? ` (${levelName})` : ""}.`,
  });
}

// ─── Email 5: Confirmación de pago / inscripción (v2 Editorial Atelier) ───────
const TILE_MONTHS = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

function shortDayLabel(daysStr: string): string {
  return (daysStr || "")
    .replace(/lunes y mi[eé]rcoles/gi, "Lun y Mié")
    .replace(/martes y jueves/gi, "Mar y Jue")
    .replace(/s[aá]bado/gi, "Sáb");
}

export async function sendPaymentConfirmation(params: {
  name: string;
  email: string;
  courses: Array<{ slug?: string; title: string; levelName: string; price: number; selectedStartDate?: string | null }>;
  orderId: string;
  totalPaid: number;
  paymentMethod?: string;
  pais?: string | null;
  currency?: string | null;
}) {
  const { name, email, courses, orderId, totalPaid, paymentMethod } = params;
  const paisIso = normalizarPais(params.pais);
  const paisObj = getPais(paisIso);
  const chargeCurrency = (params.currency || "CLP").toUpperCase();

  let activeSchedules: ScheduleRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("course_schedules")
      .select("*")
      .eq("is_active", true)
      .neq("course_slug", "comunidad")
      .order("start_date", { ascending: true });
    if (data) activeSchedules = data as ScheduleRow[];
  } catch (err) {
    console.warn("No se pudieron cargar los horarios dinámicos para el email de confirmación, usando fallbacks.", err);
  }

  const formatCharge = (amount: number) =>
    chargeCurrency === "CLP" ? `${formatCLP(amount)} CLP` : montoConCodigo(paisIso, amount);

  const emailCourses: PaymentEmailCourseItem[] = courses.map((c) => {
    const sched = scheduleForEnrollment(activeSchedules, c.slug, c.levelName, c.selectedStartDate);
    const rawDateKey = sched?.start_date
      ? scheduleDateKey(sched.start_date)
      : c.selectedStartDate
        ? scheduleDateKey(c.selectedStartDate)
        : null;

    const conv =
      sched && rawDateKey
        ? convertSchedule(sched.start_date, sched.schedule_time, sched.schedule_days, zonaDe(paisIso))
        : null;

    const startDateFull = rawDateKey ? formatScheduleDate(conv?.date || rawDateKey) : "Por confirmar";
    const startDateShort = startDateFull.replace(/\s+de\s+\d{4}$/, "");
    const rawDays = conv?.days || sched?.schedule_days || "Por confirmar";
    const days = shortDayLabel(rawDays);
    const timeShort = conv?.time
      ? conv.time.replace(/\s*·\s*hora\s+de[^·]*$/i, "").trim()
      : "Por confirmar";

    let tileMonth: string | undefined;
    let tileDay: string | undefined;
    let tileSub: string | undefined;
    if (rawDateKey) {
      const dt = new Date(`${conv?.date || rawDateKey}T12:00:00`);
      if (!Number.isNaN(dt.getTime())) {
        tileMonth = TILE_MONTHS[dt.getMonth()];
        tileDay = String(dt.getDate()).padStart(2, "0");
        const startHour = timeShort.match(/\d{1,2}:\d{2}/)?.[0];
        tileSub = startHour ? `${startHour} ${paisIso.toUpperCase()}` : paisIso.toUpperCase();
      }
    }

    const calendarUrl =
      sched && rawDateKey
        ? buildGoogleCalendarUrl({
            title: `Primera clase ${c.title} - ProgramBI`,
            startDate: rawDateKey,
            scheduleTime: sched.schedule_time,
            details: `Clase en vivo vía Zoom (${c.levelName}). El enlace llega a tu correo 1 hora antes de comenzar.`,
          })
        : null;

    const courseMeta = c.slug ? getCourseBySlug(c.slug) : undefined;
    const localCoursePrice =
      chargeCurrency !== "CLP" && c.slug ? precioCurso(paisIso, c.slug, []) : null;
    const itemFormatted =
      chargeCurrency === "CLP"
        ? formatCharge(c.price)
        : courses.length === 1
          ? formatCharge(totalPaid)
          : localCoursePrice != null
            ? montoConCodigo(paisIso, localCoursePrice)
            : formatCharge(c.price);

    return {
      title: c.title,
      levelName: c.levelName,
      durationHours: courseMeta?.durationHours,
      startDateShort,
      startDateFull,
      days,
      timeShort,
      zoneLabel: timeShort !== "Por confirmar" ? `Hora de ${paisObj.nombre}` : "",
      tileMonth,
      tileDay,
      tileSub,
      calendarUrl,
      formattedPrice: itemFormatted,
    };
  });

  // Si un país internacional se procesó en CLP (fallback), mostramos la referencia local
  let localReferenceNote: string | null = null;
  if (chargeCurrency === "CLP" && paisIso !== "cl" && courses.length === 1 && courses[0]?.slug) {
    const refLocal = precioCurso(paisIso, courses[0].slug, []);
    if (refLocal != null) {
      localReferenceNote = `Referencia ${paisObj.nombre}: ${montoConCodigo(paisIso, refLocal)} · Procesado en pesos chilenos (CLP)`;
    }
  }

  const cleanPaymentMethod = paymentMethod
    ? paymentMethod.replace(/\s*\(.*\)/gi, "").trim()
    : "Mercado Pago";
  const totalFormatted = formatCharge(totalPaid);

  const html = buildPaymentConfirmationEmailHtml({
    name,
    email,
    courses: emailCourses,
    orderId,
    totalFormatted,
    localReferenceNote,
    paymentMethod: cleanPaymentMethod,
    countryName: paisObj.nombre,
    currencyCode: chargeCurrency,
  });

  const primaryTitle = courses[0]?.title || "ProgramBI";
  const subject = `Inscripción confirmada: ${primaryTitle} (${orderId})`;

  await sendEmail({
    to: email,
    toName: name,
    subject,
    html,
    text: `Hola ${name}, tu pago fue confirmado (${totalFormatted}). Orden: ${orderId}. Cursos: ${courses.map((c) => `${c.title} (${c.levelName})`).join(", ")}. Ingresa a tu cuenta en ${SITE_URL}/comunidad o escríbenos por WhatsApp al +56 9 3540 9699.`,
    replyTo: ADMIN_EMAIL,
  });
}

// ─── Email 5b: Notificación de compra exitosa al administrador ──────────────────
export async function sendNewPurchaseNotificationToAdmin(params: {
  name: string;
  email: string;
  phone?: string;
  courses: Array<{ slug?: string; title: string; levelName: string; price: number; selectedStartDate?: string | null }>;
  orderId: string;
  totalPaid: number;
  paymentMethod?: string;
  adminEmail?: string;
}) {
  const { name, email, phone, courses, orderId, totalPaid, paymentMethod, adminEmail } = params;

  // Intentar obtener las fechas reales desde Supabase
  let activeSchedules: ScheduleRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("course_schedules")
      .select("*")
      .eq("is_active", true)
      .neq("course_slug", "comunidad")
      .order("start_date", { ascending: true });
    if (data) activeSchedules = data as ScheduleRow[];
  } catch (err) {
    console.warn("Could not load schedules for admin notification:", err);
  }

  const courseRows = courses.map(c => {
    const sched = scheduleForEnrollment(activeSchedules, c.slug, c.levelName, c.selectedStartDate);

    const hasSchedule = !!sched;
    const dateFormatted = hasSchedule ? formatScheduleDate(sched.start_date) : (c.selectedStartDate ? formatScheduleDate(c.selectedStartDate) : "Por confirmar");
    const days = hasSchedule ? sched.schedule_days : "Por confirmar";
    const time = hasSchedule ? sched.schedule_time : "Por confirmar";

    return `
      <tr style="border-bottom:1px solid #ECEEF2;">
        <td style="padding:12px 0;font-size:14px;color:#111214;text-align:left;font-weight:bold;">
          ${escapeHtml(c.title)} (${escapeHtml(c.levelName)})
          <div style="font-size:11px;color:#0B63C5;font-weight:normal;margin-top:4px;">
            Inicio: ${escapeHtml(dateFormatted)} <br/>
            Horario: ${escapeHtml(days)} ${escapeHtml(time)}
          </div>
        </td>
        <td style="padding:12px 0;font-size:14px;font-weight:bold;color:#111214;text-align:right;vertical-align:top;">${formatCLP(c.price)}</td>
      </tr>
    `;
  }).join("");

  const timestamp = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : "";

  const html = wrapHtml("Nueva venta procesada | ProgramBI", `
    <div style="display:inline-block;background-color:#ECF8F2;color:#0E7A4D;font-size:10.5px;font-weight:800;padding:4px 12px;border-radius:6px;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">
      Nueva Venta Confirmada
    </div>
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:900;color:#111214;letter-spacing:-0.5px;">Venta de ${safeName}</h1>
    <p style="margin:0 0 20px;font-size:12px;color:#5F6670;">Confirmada el ${timestamp}</p>

    <h2 style="font-size:11px;font-weight:800;color:#5F6670;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:8px;text-align:left;border-bottom:1px solid #ECEEF2;padding-bottom:6px;">Datos del Alumno</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      <tr><td style="padding:8px 0;font-size:13px;color:#4B5058;width:120px;">Nombre</td><td style="padding:8px 0;font-size:14px;font-weight:700;color:#111214;">${safeName}</td></tr>
      <tr><td style="padding:8px 0;font-size:13px;color:#4B5058;">Email</td><td style="padding:8px 0;font-size:14px;font-weight:600;"><a href="mailto:${safeEmail}" style="color:#0B63C5;text-decoration:underline;">${safeEmail}</a></td></tr>
      ${phone ? `<tr><td style="padding:8px 0;font-size:13px;color:#4B5058;">WhatsApp</td><td style="padding:8px 0;font-size:14px;font-weight:700;"><a href="https://wa.me/${phone.replace(/[^0-9]/g, "")}" style="color:#0E7A4D;text-decoration:none;">${safePhone}</a></td></tr>` : ""}
    </table>

    <h2 style="font-size:11px;font-weight:800;color:#5F6670;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:8px;text-align:left;border-bottom:1px solid #ECEEF2;padding-bottom:6px;">Detalle de la Compra</h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tbody>${courseRows}</tbody>
      <tfoot>
        <tr>
          <td style="padding-top:12px;font-size:14px;font-weight:800;color:#111214;text-align:left;">Total Recaudado</td>
          <td style="padding-top:12px;font-size:18px;font-weight:900;color:#0E7A4D;text-align:right;">${formatCLP(totalPaid)}</td>
        </tr>
      </tfoot>
    </table>

    <div style="background-color:#F7F7F8;border:1px solid #E4E6EB;border-radius:10px;padding:14px 16px;font-size:12px;color:#4B5058;margin-top:10px;">
      <strong style="color:#111214;">Método de Pago:</strong> ${escapeHtml(paymentMethod || "Flow")} <br/>
      <strong style="color:#111214;">ID Orden:</strong> <span style="font-family:monospace;color:#111214;font-weight:700;">${escapeHtml(orderId)}</span>
    </div>

    <div style="margin-top:24px;">
      <table cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding-right:10px;">
            <a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Bienvenido a ProgramBI - ${name}`)}" 
               style="display:inline-block;background-color:#111214;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;">
              Escribir Email
            </a>
          </td>
          ${phone ? `<td>
            <a href="https://wa.me/${phone.replace(/[^0-9]/g, "")}" 
               style="display:inline-block;background-color:#F7F7F8;border:1px solid #D2D6DC;color:#111214;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;">
              Chatear WhatsApp
            </a>
          </td>` : ""}
        </tr>
      </table>
    </div>
  `);

  const transporter = getTransporter();

  // Email to moliva@programbi.cl
  await transporter.sendMail({
    from: fromAddress(),
    to: adminEmail || "moliva@programbi.cl",
    subject: `💰 ¡Nueva Venta! ${name} — ${courses.map(c => c.title).join(", ")}`,
    html,
    text: `¡Nueva Venta! Alumno: ${name} | Email: ${email}${phone ? ` | WhatsApp: ${phone}` : ""} | Cursos: ${courses.map(c => `${c.title} (${c.levelName})`).join(", ")} | Total: ${formatCLP(totalPaid)} | Orden: ${orderId}`,
    replyTo: email,
  });
}

// ─── Email 6: Bienvenida membresía ────────────────────────────────────────────
export async function sendMembershipWelcome(params: {
  name: string;
  email: string;
  planName: string;
  price: number;
}) {
  const { name, email, planName, price } = params;

  const html = wrapHtml("¡Bienvenido a la Comunidad! — ProgramBI", `
    <div style="text-align:center;padding:14px 0 24px;">
      <div style="display:inline-block;background-color:#DCFCE7;color:#166534;font-size:10.5px;font-weight:800;padding:4px 12px;border-radius:9999px;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">
        🚀 Membresía Activa
      </div>
      <h1 style="margin:4px 0 6px;font-size:24px;font-weight:900;color:#171716;letter-spacing:-0.5px;">¡Bienvenido, ${name}!</h1>
      <p style="margin:0;font-size:14px;color:#5F5E59;max-width:380px;margin:6px auto 0;">Ahora eres parte oficial de la comunidad ProgramBI. Tu suscripción a <strong>${planName}</strong> ya está habilitada.</p>
    </div>

    <!-- TARJETA PLAN DARK -->
    <div style="background-color:#171716;border-radius:16px;padding:24px;margin-bottom:24px;text-align:center;color:#FFFFFF;border:1px solid #2B2A27;">
      <div style="font-size:10.5px;font-weight:800;color:#8C8B85;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:6px;">Plan Activo</div>
      <div style="font-size:26px;font-weight:900;color:#FFFFFF;letter-spacing:-0.5px;">${planName}</div>
      <div style="font-size:15px;color:#EBEBE6;margin-top:4px;font-weight:600;">${formatCLP(price)} / mes</div>
    </div>

    <div style="margin-bottom:24px;">
      ${[
      ["💬", "Comunidad privada", "Conecta con cientos de profesionales y analistas de datos."],
      ["🤖", "Asistente IA ProgramBI", "Soporte interactivo y resolución de dudas sobre código."],
      ["📚", "Biblioteca de recursos", "Plantillas de Power BI, scripts SQL y proyectos reales."],
      ["🎓", "Descuentos en cursos", "Beneficios y tarifas preferenciales en todos nuestros programas."],
    ].map(([icon, title, desc]) => `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:14px 16px;margin-bottom:10px;">
          <tr>
            <td width="36" valign="top" style="font-size:20px;padding-right:10px;">${icon}</td>
            <td valign="top">
              <div style="font-size:13.5px;font-weight:800;color:#171716;">${title}</div>
              <div style="font-size:12px;color:#5F5E59;margin-top:2px;">${desc}</div>
            </td>
          </tr>
        </table>
      `).join("")}
    </div>

    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:9999px;letter-spacing:0.2px;">
        Acceder al Campus de la Comunidad →
      </a>
    </div>
  `);

  await sendEmail({
    to: email,
    toName: name,
    subject: `🚀 ¡Bienvenido a ProgramBI ${planName}!`,
    html,
    text: `¡Bienvenido ${name}! Tu membresía ${planName} está activa. Accede a la comunidad en programbi.com/comunidad`,
  });
}

// ─── Bolsa de Trabajo ────────────────────────────────────────────────────────

export async function sendCompanyApprovalEmail(params: {
  to: string;
  companyName: string;
  approved: boolean;
  reason?: string;
}) {
  const { to, companyName, approved, reason } = params;
  const html = wrapHtml(
    approved ? "Empresa aprobada" : "Registro rechazado",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola,</p>
    ${
      approved
        ? `
      <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
        <strong style="color:#171716;">«${companyName}» fue aprobada</strong> para publicar vacantes en la
        Bolsa de Trabajo de ProgramBI. Ya puedes crear tu primera vacante desde tu panel.
      </p>
      <div style="text-align:center;margin-top:24px;">
        <a href="https://www.programbi.com/comunidad/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
          Publicar mi primera vacante →
        </a>
      </div>`
        : `
      <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
        Tu solicitud para registrar a <strong style="color:#171716;">«${companyName}»</strong> en la Bolsa de
        Trabajo de ProgramBI no fue aprobada${reason ? `: <em>${reason}</em>` : ""}.
      </p>
      <p style="margin:12px 0 0;font-size:13px;color:#8C8B85;">
        Si crees que fue un error, escríbenos a ${ADMIN_EMAIL}.
      </p>`
    }
  `
  );

  await sendEmail({
    to,
    subject: approved
      ? `✅ ${companyName} aprobada en la Bolsa de Trabajo ProgramBI`
      : `Registro de ${companyName} en la Bolsa de Trabajo`,
    html,
    text: approved
      ? `${companyName} fue aprobada para publicar vacantes. Entra a programbi.com/comunidad/empleos`
      : `Tu solicitud para ${companyName} no fue aprobada${reason ? `: ${reason}` : ""}.`,
  });
}

export async function sendNewApplicationEmail(params: {
  to: string;
  companyName: string;
  jobTitle: string;
  candidateName: string;
  verifiedSkills: string[];
  hasCv: boolean;
}) {
  const { to, companyName, jobTitle, candidateName, verifiedSkills, hasCv } = params;
  const html = wrapHtml(
    "Nueva postulación",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola equipo ${companyName},</p>
    <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
      <strong style="color:#171716;">${candidateName}</strong> postuló a tu vacante <strong style="color:#171716;">«${jobTitle}»</strong>.
    </p>
    ${
      verifiedSkills.length
        ? `<p style="margin:14px 0 0;font-size:12.5px;color:#5F5E59;font-weight:700;">
             Certificados ProgramBI verificados del candidato:
           </p>
           <div style="margin-top:8px;">
             ${verifiedSkills
               .map(
                 (s) =>
                   `<span style="display:inline-block;background-color:#DCFCE7;color:#166534;border:1px solid #BBF7D0;border-radius:9999px;padding:3px 10px;font-size:11.5px;font-weight:700;margin:0 4px 4px 0;">✓ ${s}</span>`
               )
               .join("")}
           </div>`
        : ""
    }
    ${hasCv ? `<p style="margin:12px 0 0;font-size:12.5px;color:#8C8B85;">El candidato adjuntó su CV (descargable desde el panel).</p>` : ""}
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Revisar postulación →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    subject: `📌 Nueva postulación: ${candidateName} → ${jobTitle}`,
    html,
    text: `${candidateName} postuló a «${jobTitle}». Revisa la postulación en programbi.com/comunidad/empleos`,
  });
}

export async function sendCandidateStatusEmail(params: {
  to: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  statusLabel: string;
}) {
  const { to, candidateName, jobTitle, companyName, statusLabel } = params;
  const html = wrapHtml(
    "Actualización de tu postulación",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola ${candidateName},</p>
    <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
      Tu postulación a <strong style="color:#171716;">«${jobTitle}»</strong> (${companyName}) avanzó de etapa:
    </p>
    <div style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:18px;text-align:center;margin-top:16px;">
      <div style="font-size:10.5px;font-weight:800;color:#8C8B85;text-transform:uppercase;letter-spacing:1.2px;">Nuevo estado</div>
      <div style="font-size:20px;font-weight:900;color:#171716;margin-top:4px;">${statusLabel}</div>
    </div>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Ver mis postulaciones →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    toName: candidateName,
    subject: `🔄 Tu postulación a «${jobTitle}»: ${statusLabel}`,
    html,
    text: `Tu postulación a «${jobTitle}» (${companyName}) ahora está en estado: ${statusLabel}.`,
  });
}

export async function sendJobExpiringEmail(params: {
  to: string;
  companyName: string;
  jobTitle: string;
  daysLeft: number;
}) {
  const { to, companyName, jobTitle, daysLeft } = params;
  const html = wrapHtml(
    "Tu vacante está por expirar",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola equipo ${companyName},</p>
    <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
      Tu vacante <strong style="color:#171716;">«${jobTitle}»</strong> ${
        daysLeft <= 0
          ? "ya expiró y dejó de aparecer en la bolsa de trabajo."
          : `expira en <strong style="color:#171716;">${daysLeft} ${daysLeft === 1 ? "día" : "días"}</strong>.`
      }
    </p>
    <p style="margin:12px 0 0;font-size:13px;color:#8C8B85;">
      Extiende su vigencia 30 días más con un clic desde tu panel si el cargo sigue abierto.
    </p>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Gestionar mis vacantes →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    subject: `⏳ «${jobTitle}» ${daysLeft <= 0 ? "expiró" : `expira en ${daysLeft} ${daysLeft === 1 ? "día" : "días"}`}`,
    html,
    text: `Tu vacante «${jobTitle}» ${daysLeft <= 0 ? "expiró" : `expira en ${daysLeft} días`}. Extiéndela desde programbi.com/comunidad/empleos`,
  });
}

export async function sendFeatureConfirmationEmail(params: {
  to: string;
  companyName: string;
  jobTitle: string;
  days: number;
  featuredUntil: string;
  amountClp: number | null;
}) {
  const { to, companyName, jobTitle, days, featuredUntil, amountClp } = params;
  const until = new Date(featuredUntil).toLocaleDateString("es-CL", { day: "numeric", month: "long" });
  const html = wrapHtml(
    "Tu vacante está destacada",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola equipo ${companyName},</p>
    <div style="background-color:#DCFCE7;border:1px solid #BBF7D0;border-radius:14px;padding:20px;margin:20px 0;text-align:center;">
      <div style="font-size:10.5px;font-weight:800;color:#166534;text-transform:uppercase;letter-spacing:1.2px;">Vacante Destacada Activa</div>
      <div style="font-size:20px;font-weight:900;color:#171716;margin-top:4px;">${jobTitle}</div>
      <div style="font-size:13.5px;color:#166534;margin-top:6px;font-weight:600;">
        ${days} días · visible arriba del listado hasta el <strong>${until}</strong>
      </div>
      ${amountClp ? `<div style="font-size:12px;color:#5F5E59;margin-top:4px;">Pagado: ${formatCLP(amountClp)}</div>` : ""}
    </div>
    <p style="margin:0;font-size:13.5px;line-height:1.65;color:#5F5E59;">
      Tu vacante aparecerá en primer lugar en la Bolsa de Trabajo y con la etiqueta
      «Destacada», recibiendo en promedio mucha más visibilidad.
    </p>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Ver mis vacantes →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    subject: `⭐ «${jobTitle}» ahora está destacada por ${days} días`,
    html,
    text: `Tu vacante «${jobTitle}» está destacada hasta el ${until}.`,
  });
}

export async function sendJobAlertsDigestEmail(params: {
  to: string;
  candidateName: string;
  alertName: string;
  jobs: Array<{ title: string; company: string; location: string; url: string; salary?: string | null }>;
}) {
  const { to, candidateName, alertName, jobs } = params;
  const rows = jobs
    .map(
      (j) => `
      <a href="${j.url}" style="display:block;background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:14px 16px;margin-bottom:10px;text-decoration:none;">
        <div style="font-size:14.5px;font-weight:700;color:#171716;">${j.title}</div>
        <div style="font-size:12.5px;color:#5F5E59;margin-top:2px;">${j.company} · ${j.location}${j.salary ? ` · <strong style="color:#171716;">${j.salary}</strong>` : ""}</div>
      </a>`
    )
    .join("");

  const html = wrapHtml(
    "Nuevas vacantes para ti",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola ${candidateName},</p>
    <p style="margin:14px 0 0;font-size:14px;line-height:1.65;color:#5F5E59;">
      Tu alerta <strong style="color:#171716;">«${alertName}»</strong> encontró ${jobs.length} ${
        jobs.length === 1 ? "vacante nueva" : "vacantes nuevas"
      } en la Bolsa de Trabajo de ProgramBI:
    </p>
    <div style="margin-top:16px;">${rows}</div>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/empleos" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Ver todas las vacantes →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    toName: candidateName,
    subject: `🔔 ${jobs.length} ${jobs.length === 1 ? "vacante nueva" : "vacantes nuevas"} para tu alerta «${alertName}»`,
    html,
    text: `Tu alerta «${alertName}» encontró ${jobs.length} vacantes nuevas: ${jobs.map((j) => j.title).join(", ")}.`,
  });
}

export async function sendTalentContactEmail(params: {
  to: string;
  candidateName: string;
  companyName: string;
  jobContext?: string | null;
  message?: string | null;
}) {
  const { to, candidateName, companyName, jobContext, message } = params;
  const html = wrapHtml(
    "Una empresa quiere contactarte",
    `
    <p style="margin:0;font-size:15px;color:#171716;font-weight:700;">Hola ${candidateName},</p>
    <div style="background-color:#F7F7F4;border:1px solid #E5E5E0;border-radius:12px;padding:18px;margin:18px 0;">
      <p style="margin:0;font-size:14px;line-height:1.65;color:#5F5E59;">
        La empresa <strong style="color:#171716;">${companyName}</strong> vio tu perfil en el directorio de talento
        de ProgramBI${jobContext ? ` y quiere conversar por <strong style="color:#171716;">${jobContext}</strong>` : ""}.
      </p>
      ${message ? `<p style="margin:10px 0 0;font-size:13px;line-height:1.6;color:#8C8B85;font-style:italic;">"${message}"</p>` : ""}
    </div>
    <p style="margin:0;font-size:13px;color:#5F5E59;">
      Si te interesa, responde directamente al email de contacto de la empresa que
      aparece en la notificación dentro de tu portal ProgramBI.
    </p>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://www.programbi.com/comunidad" style="display:inline-block;background-color:#171716;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13.5px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:9999px;">
        Ir a mi portal →
      </a>
    </div>
  `
  );

  await sendEmail({
    to,
    toName: candidateName,
    subject: `💼 ${companyName} quiere contactarte`,
    html,
    text: `La empresa ${companyName} vio tu perfil en el directorio de talento de ProgramBI y quiere contactarte.`,
  });
}
