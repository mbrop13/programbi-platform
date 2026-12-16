import { sendTransactionalEmail } from "@/lib/email/mailersend";
import { formatFechaChile, formatFechaCortaChile } from "@/lib/campanas/regalos-navidad";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapGiftEmailHtml(title: string, badge: string, content: string): string {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="es">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: #F5F4F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111214; }
    @media screen and (max-width: 620px) {
      .outer { padding: 12px 8px !important; }
      .card { border-radius: 16px !important; }
      .mp { padding-left: 20px !important; padding-right: 20px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F5F4F0;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F5F4F0;">
    <tr><td align="center" style="padding:32px 16px 48px;" class="outer">
      <table width="600" cellpadding="0" cellspacing="0" border="0" class="card" style="background-color:#FFFFFF;border:1px solid #E4E1D9;border-radius:20px;overflow:hidden;max-width:600px;width:100%;">
        <tr>
          <td style="background-color:#134E3A;padding:26px 36px;text-align:center;" class="mp">
            <a href="https://www.programbi.com/regalo" target="_blank" style="text-decoration:none;color:#FFFFFF;font-size:20px;font-weight:700;letter-spacing:-0.02em;">ProgramBI</a>
            <div style="margin-top:8px;">
              <span style="display:inline-block;background-color:rgba(255,255,255,0.14);color:#F6E7C8;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;padding:4px 12px;border-radius:9999px;">
                ${esc(badge)}
              </span>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 36px;" class="mp">
            ${content}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px;border-top:1px solid #EAE7DF;background-color:#FAF9F6;text-align:center;font-size:12px;color:#666A72;line-height:1.6;" class="mp">
            ProgramBI · Cursos en vivo de datos e inteligencia artificial<br/>
            <a href="https://www.programbi.com" style="color:#134E3A;text-decoration:none;font-weight:600;">programbi.com</a> ·
            <a href="https://www.programbi.com/regalo" style="color:#134E3A;text-decoration:none;font-weight:600;">Regala un curso</a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function ctaButton(href: string, label: string, bg: string = "#134E3A"): string {
  return `<table cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;">
    <tr>
      <td align="center" style="border-radius:10px;background-color:${bg};">
        <a href="${href}" target="_blank" style="display:inline-block;padding:14px 24px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:10px;">
          ${esc(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

export async function sendGiftBuyerConfirmationEmail(params: {
  buyerName: string;
  buyerEmail: string;
  recipientName: string;
  recipientEmail: string;
  courseTitle: string;
  levelName?: string | null;
  commerceOrder: string;
  giftUrl: string;
  certificateUrl: string;
  correctEmailUrl: string;
  scheduledDeliveryAtIso: string;
  isImmediateDelivery: boolean;
  expiresAtIso: string;
  buyerCouponCode?: string | null;
  buyerCouponDiscountPct?: number | null;
  buyerCouponExpiresAtIso?: string | null;
}) {
  const deliveryLine = params.isImmediateDelivery
    ? "Inmediata (ya enviamos el correo de regalo al destinatario)"
    : formatFechaChile(params.scheduledDeliveryAtIso);
  const expText = formatFechaCortaChile(params.expiresAtIso);

  const courseDisplay =
    params.levelName && params.levelName !== "Básico" && !params.courseTitle.includes(params.levelName)
      ? `${params.courseTitle} (${params.levelName})`
      : params.courseTitle;

  const couponBlockHtml = params.buyerCouponCode
    ? `<div style="margin-top:24px;padding:18px 20px;border-radius:12px;border:1px solid #E5D4B3;background-color:#FBF8F1;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#9A7432;">Beneficio para ti</p>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.55;color:#111214;">
          Tienes un cupón personal del <strong>${params.buyerCouponDiscountPct ?? 10}% de descuento</strong> para comprar un curso para ti (un solo uso, válido hasta el ${esc(formatFechaCortaChile(params.buyerCouponExpiresAtIso || params.expiresAtIso))}):
        </p>
        <p style="margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;letter-spacing:0.08em;color:#134E3A;">
          ${esc(params.buyerCouponCode)}
        </p>
      </div>`
    : "";

  const html = wrapGiftEmailHtml(
    "Confirmación de tu regalo ProgramBI",
    "Regalo confirmado",
    `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111214;">¡Gracias por regalar formación en vivo, ${esc(params.buyerName)}!</h1>
     <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#4B5058;">
       Tu compra quedó aprobada (orden <strong>${esc(params.commerceOrder)}</strong>). Aquí tienes todo listo para compartir o imprimir tu regalo.
     </p>
     <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7F5;border:1px solid #EAE7DF;border-radius:12px;margin-bottom:20px;">
       <tr><td style="padding:18px 20px;font-size:14px;line-height:1.65;color:#111214;">
         <strong>Curso regalado:</strong> ${esc(courseDisplay)}<br/>
         <strong>Para:</strong> ${esc(params.recipientName)} (${esc(params.recipientEmail)})<br/>
         <strong>Entrega programada:</strong> ${esc(deliveryLine)}<br/>
         <strong>Vigencia para activar:</strong> 12 meses (hasta el ${esc(expText)})
       </td></tr>
     </table>
     ${ctaButton(params.certificateUrl, "Descargar certificado (PDF)")}
     <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#4B5058;">
       <strong>Enlace único del regalo:</strong><br/>
       <a href="${params.giftUrl}" style="color:#134E3A;word-break:break-all;">${esc(params.giftUrl)}</a>
     </p>
     <p style="margin:0 0 14px;font-size:13px;line-height:1.55;color:#666A72;">
       Importante: quien tenga el enlace igual necesitará ingresar el correo <strong>${esc(params.recipientEmail)}</strong> para abrirlo.
     </p>
     <p style="margin:0;font-size:13px;line-height:1.55;color:#666A72;">
       ¿Ingresaste mal el correo del destinatario? Mientras no haya abierto el regalo, puedes corregirlo aquí:
       <a href="${params.correctEmailUrl}" style="color:#134E3A;font-weight:600;">Corregir correo</a>.
     </p>
     ${couponBlockHtml}`
  );

  const text = [
    `Hola ${params.buyerName},`,
    ``,
    `Tu compra de regalo quedó confirmada (orden ${params.commerceOrder}).`,
    `Curso: ${courseDisplay}`,
    `Para: ${params.recipientName} (${params.recipientEmail})`,
    `Entrega: ${deliveryLine}`,
    `Vigencia para activar: hasta el ${expText}`,
    ``,
    `Enlace del regalo: ${params.giftUrl}`,
    `Descargar certificado PDF: ${params.certificateUrl}`,
    `Corregir correo antes de abrir: ${params.correctEmailUrl}`,
    params.buyerCouponCode
      ? `\nTu cupón personal del ${params.buyerCouponDiscountPct ?? 10}% para un curso propio: ${params.buyerCouponCode} (un solo uso).`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  await sendTransactionalEmail({
    to: params.buyerEmail,
    toName: params.buyerName,
    subject: `Confirmación de tu regalo ProgramBI (${params.commerceOrder})`,
    html,
    text,
  });
}

export async function sendGiftRecipientDeliveryEmail(params: {
  recipientName: string;
  recipientEmail: string;
  buyerName: string;
  giftUrl: string;
  expiresAtIso: string;
}) {
  const expText = formatFechaCortaChile(params.expiresAtIso);

  // Asunto sin revelar el curso para mantener la sorpresa
  const subject = `Tienes un regalo de ${params.buyerName}`;

  const html = wrapGiftEmailHtml(
    subject,
    "Tienes un regalo",
    `<h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:#111214;">¡${esc(params.recipientName)}, tienes un regalo de ${esc(params.buyerName)}!</h1>
     <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#4B5058;">
       ${esc(params.buyerName)} te regaló un curso en vivo de ProgramBI. Abre tu regalo para descubrir qué curso es, leer su dedicatoria y elegir cuándo comenzar.
     </p>
     ${ctaButton(params.giftUrl, "Abrir mi regalo")}
     <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#666A72;">
       Para abrirlo necesitarás ingresar este mismo correo (<strong>${esc(params.recipientEmail)}</strong>).
     </p>
     <p style="margin:0;font-size:13px;line-height:1.6;color:#666A72;">
       Tienes 12 meses para activarlo (hasta el ${esc(expText)}).
     </p>`
  );

  const text = [
    `¡Hola ${params.recipientName}!`,
    ``,
    `${params.buyerName} te regaló un curso en vivo de ProgramBI.`,
    `Abre tu regalo aquí: ${params.giftUrl}`,
    ``,
    `Para abrirlo ingresa este mismo correo (${params.recipientEmail}).`,
    `Tienes 12 meses para activarlo (hasta el ${expText}).`,
  ].join("\n");

  await sendTransactionalEmail({
    to: params.recipientEmail,
    toName: params.recipientName,
    subject,
    html,
    text,
  });
}

export async function sendGiftOpenedBuyerEmail(params: {
  buyerName: string;
  buyerEmail: string;
  recipientName: string;
  courseTitle: string;
}) {
  const subject = `${params.recipientName} abrió su regalo de ProgramBI`;
  const html = wrapGiftEmailHtml(
    subject,
    "Regalo abierto",
    `<h1 style="margin:0 0 12px;font-size:21px;color:#111214;">¡Tu regalo fue abierto!</h1>
     <p style="margin:0;font-size:15px;line-height:1.65;color:#4B5058;">
       Hola ${esc(params.buyerName)}, te avisamos que <strong>${esc(params.recipientName)}</strong> acaba de abrir su regalo del curso <strong>${esc(params.courseTitle)}</strong>. Te notificaremos también cuando elija su fecha de inicio.
     </p>`
  );
  const text = `Hola ${params.buyerName}, ${params.recipientName} acaba de abrir su regalo del curso ${params.courseTitle}.`;

  await sendTransactionalEmail({
    to: params.buyerEmail,
    toName: params.buyerName,
    subject,
    html,
    text,
  });
}

export async function sendGiftActivatedBuyerEmail(params: {
  buyerName: string;
  buyerEmail: string;
  recipientName: string;
  courseTitle: string;
  startDateLabel?: string | null;
}) {
  const subject = `${params.recipientName} activó su curso de regalo`;
  const dateNote = params.startDateLabel
    ? `Eligió comenzar el ${params.startDateLabel}.`
    : "Le avisaremos apenas se publique la próxima fecha de inicio.";

  const html = wrapGiftEmailHtml(
    subject,
    "Regalo activado",
    `<h1 style="margin:0 0 12px;font-size:21px;color:#111214;">¡Tu regalo ya está activado!</h1>
     <p style="margin:0;font-size:15px;line-height:1.65;color:#4B5058;">
       Hola ${esc(params.buyerName)}, <strong>${esc(params.recipientName)}</strong> activó su inscripción en el curso <strong>${esc(params.courseTitle)}</strong>. ${esc(dateNote)}
     </p>`
  );
  const text = `Hola ${params.buyerName}, ${params.recipientName} activó su inscripción en ${params.courseTitle}. ${dateNote}`;

  await sendTransactionalEmail({
    to: params.buyerEmail,
    toName: params.buyerName,
    subject,
    html,
    text,
  });
}

export async function sendGiftReminder14dEmail(params: {
  recipientName: string;
  recipientEmail: string;
  buyerName: string;
  giftUrl: string;
  expiresAtIso: string;
}) {
  const expText = formatFechaCortaChile(params.expiresAtIso);
  const subject = `Recordatorio: tu regalo de ${params.buyerName} te está esperando`;
  const html = wrapGiftEmailHtml(
    subject,
    "Recordatorio de regalo",
    `<h1 style="margin:0 0 12px;font-size:21px;color:#111214;">Hola ${esc(params.recipientName)}, tu regalo sigue esperándote</h1>
     <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#4B5058;">
       Hace dos semanas recibiste un curso en vivo de regalo de parte de <strong>${esc(params.buyerName)}</strong>. Ábrelo cuando quieras para elegir tu fecha de inicio.
     </p>
     ${ctaButton(params.giftUrl, "Abrir mi regalo")}
     <p style="margin:0;font-size:13px;color:#666A72;">Válido hasta el ${esc(expText)}.</p>`
  );
  const text = `Hola ${params.recipientName}, tu regalo de ${params.buyerName} sigue esperándote. Ábrelo aquí: ${params.giftUrl} (válido hasta el ${expText}).`;

  await sendTransactionalEmail({
    to: params.recipientEmail,
    toName: params.recipientName,
    subject,
    html,
    text,
  });
}

export async function sendGiftExpiry30dEmail(params: {
  recipientName: string;
  recipientEmail: string;
  buyerName: string;
  giftUrl: string;
  expiresAtIso: string;
}) {
  const expText = formatFechaCortaChile(params.expiresAtIso);
  const subject = `Tu regalo de ${params.buyerName} vence en 30 días`;
  const html = wrapGiftEmailHtml(
    subject,
    "Último mes para activar",
    `<h1 style="margin:0 0 12px;font-size:21px;color:#111214;">Activa tu regalo antes del ${esc(expText)}</h1>
     <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#4B5058;">
       Hola ${esc(params.recipientName)}, tu curso de regalo enviado por <strong>${esc(params.buyerName)}</strong> vence el <strong>${esc(expText)}</strong>. Ábrelo y selecciona tu cohorte para no perderlo.
     </p>
     ${ctaButton(params.giftUrl, "Activar mi regalo")}`
  );
  const text = `Hola ${params.recipientName}, tu regalo de ${params.buyerName} vence el ${expText}. Ábrelo aquí: ${params.giftUrl}`;

  await sendTransactionalEmail({
    to: params.recipientEmail,
    toName: params.recipientName,
    subject,
    html,
    text,
  });
}
