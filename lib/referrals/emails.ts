import { SITE_URL } from "@/lib/seo";
import { cleanDisplayName } from "@/lib/security/email-input";
import { formatClp } from "./format";
import { STATUS_LABELS } from "./status";
import type { ReferralStatus } from "./types";
import {
  renderCommissionPaidEmail,
  renderIntroReceivedEmail,
  renderStatusChangeEmail,
  renderWelcomeReferrerEmail,
} from "@/emails/referrals/render";

const ADMIN_EMAIL = process.env.SES_ADMIN_EMAIL || "contacto@programbi.cl";

async function sendHtml(params: {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  try {
    const { default: nodemailer } = await import("nodemailer");
    const SMTP_HOST = process.env.SES_SMTP_HOST || "email-smtp.us-east-1.amazonaws.com";
    const SMTP_PORT = parseInt(process.env.SES_SMTP_PORT || "465", 10);
    const SMTP_USER = process.env.SES_SMTP_USER;
    const SMTP_PASS = process.env.SES_SMTP_PASS;
    const FROM_EMAIL = process.env.SES_FROM_EMAIL || "noreply@programbi.com";
    const FROM_NAME = process.env.SES_FROM_NAME || "ProgramBI";
    if (!SMTP_USER || !SMTP_PASS) {
      console.warn("[referrals/email] SMTP no configurado, skip:", params.subject);
      return;
    }
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to: params.toName ? { name: cleanDisplayName(params.toName), address: params.to } : params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
  } catch (err) {
    console.error("[referrals/email]", err);
  }
}

export async function notifyIntroReceived(params: {
  referrerName: string;
  referrerEmail: string;
  prospectName: string;
  prospectCompany: string;
}): Promise<void> {
  const html = await renderIntroReceivedEmail(params);
  await sendHtml({
    to: params.referrerEmail,
    toName: params.referrerName,
    subject: `Intro recibida: ${params.prospectName} · ${params.prospectCompany}`,
    html,
    text: `Hola ${params.referrerName}, recibimos tu intro de ${params.prospectName} (${params.prospectCompany}). El equipo la revisa antes de calificarla. Panel: ${SITE_URL}/referidos/app`,
  });
  await sendHtml({
    to: ADMIN_EMAIL,
    subject: `[Referidos] Nueva intro: ${params.prospectName} · ${params.prospectCompany}`,
    html,
    text: `Nueva intro de ${params.referrerName}: ${params.prospectName} (${params.prospectCompany}).`,
  });
}

export async function notifyStatusChange(params: {
  referrerName: string;
  referrerEmail: string;
  prospectName: string;
  prospectCompany: string;
  status: ReferralStatus;
}): Promise<void> {
  if (params.status !== "qualified" && params.status !== "won") return;
  const html = await renderStatusChangeEmail({
    ...params,
    statusLabel: STATUS_LABELS[params.status],
  });
  const subject =
    params.status === "won"
      ? `Cobro confirmado: ${params.prospectName} (comisión 15% generada)`
      : `Referido en revisión: ${params.prospectName}`;
  await sendHtml({
    to: params.referrerEmail,
    toName: params.referrerName,
    subject,
    html,
    text: `Hola ${params.referrerName}, el referido ${params.prospectName} pasó a ${STATUS_LABELS[params.status]}. ${SITE_URL}/referidos/app`,
  });
}

export async function notifyCommissionPaid(params: {
  referrerName: string;
  referrerEmail: string;
  prospectCompany: string;
  amountClp: number;
  paymentRef: string;
}): Promise<void> {
  const html = await renderCommissionPaidEmail(params);
  await sendHtml({
    to: params.referrerEmail,
    toName: params.referrerName,
    subject: `Comisión pagada: ${formatClp(params.amountClp)}`,
    html,
    text: `Hola ${params.referrerName}, transferimos ${formatClp(params.amountClp)} por la venta de ${params.prospectCompany}. Ref: ${params.paymentRef}.`,
  });
}

export async function notifyReferralPurchaseToReferrer(params: {
  referrerName: string;
  referrerEmail: string;
  prospectName: string;
  courseLabel: string;
  commissionClp: number;
  hasBank: boolean;
}): Promise<void> {
  const amountText = formatClp(params.commissionClp);
  const bankNote = params.hasBank
    ? "Ya tenemos tu cuenta bancaria registrada. Te avisaremos en cuanto hagamos la transferencia."
    : `Falta registrar tu cuenta bancaria para transferirte los ${amountText}. Agrégala en tu perfil del panel.`;
  const ctaUrl = params.hasBank ? `${SITE_URL}/referidos/app/comisiones` : `${SITE_URL}/referidos/app/perfil`;
  const ctaLabel = params.hasBank ? "Ver mis comisiones" : "Agregar cuenta bancaria";

  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;padding:0;background:#f3f3f0;font-family:Inter,Segoe UI,Arial,sans-serif;color:#171716;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;"><tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;max-width:560px;width:100%;border:1px solid rgba(23,23,22,0.08);">
        <tr><td style="padding:28px 36px 12px;border-bottom:1px solid rgba(23,23,22,0.08);">
          <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#8c8b85;font-weight:600;">ProgramBI · Referidos</div>
          <div style="font-size:22px;font-weight:700;margin-top:8px;">Ganaste ${escapeHtml(amountText)}</div>
        </td></tr>
        <tr><td style="padding:28px 36px 32px;font-size:15px;line-height:1.65;color:#5f5e59;">
          <p>Hola ${escapeHtml(params.referrerName)},</p>
          <p><strong style="color:#171716;">${escapeHtml(params.prospectName)}</strong> compró <strong style="color:#171716;">${escapeHtml(params.courseLabel)}</strong> con tu link de referido.</p>
          <p>Tu comisión del 15% quedó registrada automáticamente: <strong style="color:#0f7a4d;font-size:18px;">${escapeHtml(amountText)}</strong>.</p>
          <p>${escapeHtml(bankNote)}</p>
          <p style="margin:24px 0 0;"><a href="${ctaUrl}" style="display:inline-block;background:#171716;color:#f7f7f4;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;font-size:14px;">${escapeHtml(ctaLabel)}</a></p>
        </td></tr>
      </table>
    </td></tr></table>
  </body></html>`;

  await sendHtml({
    to: params.referrerEmail,
    toName: params.referrerName,
    subject: `Ganaste ${amountText} por tu referido`,
    html,
    text: `Hola ${params.referrerName}, ${params.prospectName} compró ${params.courseLabel} con tu link. Tu comisión del 15% es ${amountText}. ${bankNote} ${ctaUrl}`,
  });
}

export async function notifyAdminReferralPurchase(params: {
  referrerName: string;
  referrerCode: string;
  prospectName: string;
  prospectEmail: string;
  courseLabel: string;
  orderId: string;
  dealAmountClp: number;
  commissionClp: number;
  isGift?: boolean;
}): Promise<void> {
  const kind = params.isGift ? "Compra de regalo" : "Compra online";
  const subject = `[Referidos] ${kind}: ${params.referrerName} ganó ${formatClp(params.commissionClp)}`;
  const html = `<p><strong>${escapeHtml(kind)} atribuida automáticamente</strong></p>
    <ul>
      <li><strong>Referidor:</strong> ${escapeHtml(params.referrerName)} (${escapeHtml(params.referrerCode)})</li>
      <li><strong>Comprador:</strong> ${escapeHtml(params.prospectName)} (${escapeHtml(params.prospectEmail)})</li>
      <li><strong>Curso(s):</strong> ${escapeHtml(params.courseLabel)}</li>
      <li><strong>Orden:</strong> ${escapeHtml(params.orderId)}</li>
      <li><strong>Monto neto CLP:</strong> ${escapeHtml(formatClp(params.dealAmountClp))}</li>
      <li><strong>Comisión 15%:</strong> ${escapeHtml(formatClp(params.commissionClp))} (lista para transferir)</li>
    </ul>
    <p><a href="${SITE_URL}/admin/referidos">Abrir panel de referidos</a></p>`;

  await sendHtml({
    to: ADMIN_EMAIL,
    subject,
    html,
    text: `${kind}: ${params.referrerName} (${params.referrerCode}) refirió a ${params.prospectName} (${params.prospectEmail}). Curso: ${params.courseLabel}. Orden: ${params.orderId}. Monto: ${formatClp(params.dealAmountClp)}. Comisión 15%: ${formatClp(params.commissionClp)}. ${SITE_URL}/admin/referidos`,
  });
}

export async function notifyAdminReferralRefundAlert(params: {
  orderId: string;
  reason: string;
  referrerName: string;
  commissionClp: number;
}): Promise<void> {
  const subject = `[Referidos] Revisar clawback: orden ${params.orderId}`;
  await sendHtml({
    to: ADMIN_EMAIL,
    subject,
    html: `<p>La orden <strong>${escapeHtml(params.orderId)}</strong> tuvo estado <strong>${escapeHtml(params.reason)}</strong>.</p>
      <p>La comisión de ${escapeHtml(params.referrerName)} por ${escapeHtml(formatClp(params.commissionClp))} ya figuraba como pagada. Revisa si corresponde clawback dentro de la ventana de 60 días.</p>
      <p><a href="${SITE_URL}/referidos/admin/comisiones">Abrir comisiones</a></p>`,
    text: `Orden ${params.orderId} (${params.reason}). Comisión de ${params.referrerName} (${formatClp(params.commissionClp)}) ya pagada. Revisar clawback: ${SITE_URL}/referidos/admin/comisiones`,
  });
}

export async function notifyAdminReferral(params: {
  referrerName: string;
  referrerCode: string;
  prospectName: string;
  prospectEmail?: string | null;
  signedUp: boolean;
}): Promise<void> {
  const account = params.signedUp ? "Se inscribió en ProgramBI." : "Dejó sus datos con el link (puede comprar sin registrarse).";
  const who = params.prospectEmail
    ? `${params.prospectName} (${params.prospectEmail})`
    : params.prospectName;
  const subject = params.signedUp
    ? `Referido inscrito: ${params.prospectName}`
    : `Referido dejó sus datos: ${params.prospectName}`;
  const text = `${params.referrerName} (${params.referrerCode}) refirió a ${who}. ${account} ${SITE_URL}/admin/referidos`;
  await sendHtml({
    to: ADMIN_EMAIL,
    subject,
    html: `<p>${escapeHtml(params.referrerName)} (<strong>${escapeHtml(params.referrerCode)}</strong>) refirió a ${escapeHtml(who)}.</p><p>${escapeHtml(account)}</p><p><a href="${SITE_URL}/admin/referidos">Abrir panel de referidos</a></p>`,
    text,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function notifyWelcomeReferrer(params: {
  name: string;
  email: string;
  code: string;
}): Promise<void> {
  const html = await renderWelcomeReferrerEmail(params);
  await sendHtml({
    to: params.email,
    toName: params.name,
    subject: "Tu link de referidos ProgramBI está listo",
    html,
    text: `Hola ${params.name}, tu cuenta de referidor está lista. Comparte tu link: ${SITE_URL}/r/${params.code}. Panel: ${SITE_URL}/referidos/app`,
  });
}
