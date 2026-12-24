import "server-only";

import { createAdminClient } from "@/lib/supabase/server";
import { CAMPANA_REGALOS_CONFIG, campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { codigoNavidad2x1 } from "@/lib/campanas/navidad-2x1";
import { SITE_URL } from "@/lib/seo";
import {
  decryptGiftToken,
  encryptGiftToken,
  generateBuyerCouponCode,
  generateGiftToken,
  hashGiftToken,
  signGiftActionToken,
} from "./tokens";
import { buildGiftShareUrl, normalizeGiftEmail } from "./validation";
import {
  sendGiftBuyerConfirmationEmail,
  sendGiftExpiry30dEmail,
  sendGiftRecipientDeliveryEmail,
  sendGiftReminder14dEmail,
} from "./emails";
import { processGiftCronBatch, type CronGiftRow, type GiftCronSummary } from "./cron";

export async function logGiftAudit(params: {
  giftId: string | null;
  actorType: "system" | "webhook" | "cron" | "buyer" | "recipient" | "admin";
  actorId?: string | null;
  actorLabel?: string | null;
  action: string;
  details?: Record<string, unknown>;
}) {
  try {
    const adminDb = createAdminClient();
    await adminDb.from("gift_audit_logs").insert({
      gift_id: params.giftId,
      actor_type: params.actorType,
      actor_id: params.actorId ?? null,
      actor_label: params.actorLabel ?? null,
      action: params.action,
      details: params.details ?? {},
    });
  } catch (err) {
    console.error("gift_audit_logs insert error:", err);
  }
}

export function buildGiftCertificateSignedUrl(giftId: string): string {
  const sig = signGiftActionToken(giftId, "cert", 365 * 24 * 60 * 60);
  return `${SITE_URL}/api/regalos/certificado?gift=${encodeURIComponent(giftId)}&sig=${encodeURIComponent(sig)}`;
}

export function buildGiftCorrectEmailSignedUrl(giftId: string): string {
  const sig = signGiftActionToken(giftId, "edit_recipient", 90 * 24 * 60 * 60);
  return `${SITE_URL}/regalo/corregir?gift=${encodeURIComponent(giftId)}&sig=${encodeURIComponent(sig)}`;
}

/**
 * Finaliza un pago aprobado de regalo de forma idempotente:
 * - No inscribe al comprador.
 * - Transiciona `pendiente_pago -> pagado` atómicamente, genera token (>= 128 bits) y fija `expires_at = paid_at + 12 meses`.
 * - Emite el cupón personal del 10 % para quien regala (un solo registro por `gift_id`, incluso en autorregalo).
 * - Envía confirmación inmediata al comprador.
 * - Si `scheduled_delivery_at <= now` (inmediata o fecha ya pasada al pagar), envía el regalo al destinatario.
 */
export async function finalizeGiftPayment(params: {
  commerceOrder: string;
  paymentId?: string | null;
  paymentMethodLabel?: string | null;
}): Promise<{ ok: boolean; giftId?: string; alreadyProcessed?: boolean }> {
  const adminDb = createAdminClient();
  const { data: existing } = await adminDb
    .from("course_gifts")
    .select("*")
    .eq("commerce_order", params.commerceOrder)
    .maybeSingle();

  if (!existing) {
    console.error("finalizeGiftPayment: gift not found for order", params.commerceOrder);
    return { ok: false };
  }

  if (existing.status !== "pendiente_pago") {
    return { ok: true, giftId: existing.id, alreadyProcessed: true };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const expiresAt = new Date(now);
  expiresAt.setMonth(expiresAt.getMonth() + CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses);
  const expiresAtIso = expiresAt.toISOString();

  const rawToken = generateGiftToken();
  const tokenHash = hashGiftToken(rawToken);
  const tokenCiphertext = encryptGiftToken(rawToken);

  const { data: updated, error: updateErr } = await adminDb
    .from("course_gifts")
    .update({
      status: "pagado",
      payment_id: params.paymentId ?? existing.payment_id ?? null,
      token_hash: tokenHash,
      token_ciphertext: tokenCiphertext,
      paid_at: nowIso,
      expires_at: expiresAtIso,
      updated_at: nowIso,
    })
    .eq("id", existing.id)
    .eq("status", "pendiente_pago")
    .select("*")
    .maybeSingle();

  if (updateErr) return { ok: false };
  if (!updated) {
    return { ok: true, giftId: existing.id, alreadyProcessed: true };
  }

  await logGiftAudit({
    giftId: updated.id,
    actorType: "webhook",
    actorLabel: params.paymentMethodLabel || "mercadopago",
    action: "gift_paid",
    details: {
      commerce_order: params.commerceOrder,
      course_slug: updated.course_slug,
      is_self_gift: updated.is_self_gift,
    },
  });

  // Emitir cupón personal al comprador si la campaña está activa (un solo cupón por regalo).
  let buyerCouponCode: string | null = null;
  let buyerCouponDiscountPct: number | null = null;
  let buyerCouponExpiresAtIso: string | null = null;

  if (updated.campaign_code !== codigoNavidad2x1 && campanaRegalosActiva(now.getTime()) && CAMPANA_REGALOS_CONFIG.cuponCompradorPct > 0) {
    const couponExp = new Date(now.getTime() + CAMPANA_REGALOS_CONFIG.cuponCompradorVigenciaDias * 24 * 60 * 60 * 1000);
    const couponExpIso = couponExp.toISOString();
    const candidateCode = generateBuyerCouponCode();

    const { data: couponRow, error: couponErr } = await adminDb
      .from("gift_buyer_coupons")
      .insert({
        gift_id: updated.id,
        code: candidateCode,
        owner_email: normalizeGiftEmail(updated.buyer_email),
        discount_percentage: CAMPANA_REGALOS_CONFIG.cuponCompradorPct,
        allow_stacking: CAMPANA_REGALOS_CONFIG.cuponCompradorPermiteAcumular,
        campaign_code: CAMPANA_REGALOS_CONFIG.codigo,
        is_active: true,
        expires_at: couponExpIso,
      })
      .select("code, discount_percentage, expires_at")
      .maybeSingle();

    if (couponRow) {
      buyerCouponCode = couponRow.code;
      buyerCouponDiscountPct = couponRow.discount_percentage;
      buyerCouponExpiresAtIso = couponRow.expires_at;
    } else if (couponErr) {
      console.error("Error creating gift buyer coupon:", couponErr);
    }
  }

  const scheduledMs = new Date(updated.scheduled_delivery_at).getTime();
  const isImmediate = !Number.isFinite(scheduledMs) || scheduledMs <= now.getTime() + 60_000;
  const giftShareUrl = buildGiftShareUrl(rawToken, "email");

  // Enviar confirmación inmediata al comprador (no revertir el pago si falla el correo)
  try {
    await sendGiftBuyerConfirmationEmail({
      buyerName: updated.buyer_name,
      buyerEmail: updated.buyer_email,
      recipientName: updated.recipient_name,
      recipientEmail: updated.recipient_email,
      courseTitle: updated.course_title,
      levelName: updated.level_name,
      commerceOrder: updated.commerce_order,
      giftUrl: giftShareUrl,
      certificateUrl: buildGiftCertificateSignedUrl(updated.id),
      correctEmailUrl: buildGiftCorrectEmailSignedUrl(updated.id),
      scheduledDeliveryAtIso: updated.scheduled_delivery_at,
      isImmediateDelivery: isImmediate,
      expiresAtIso,
      buyerCouponCode,
      buyerCouponDiscountPct,
      buyerCouponExpiresAtIso,
    });
    await adminDb
      .from("course_gifts")
      .update({ buyer_email_sent_at: new Date().toISOString() })
      .eq("id", updated.id);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error enviando confirmación al comprador";
    console.error("Gift buyer email failed:", msg);
    await adminDb
      .from("course_gifts")
      .update({ last_email_error: `buyer_confirmation: ${msg}` })
      .eq("id", updated.id);
    await logGiftAudit({
      giftId: updated.id,
      actorType: "system",
      action: "email_error",
      details: { target: "buyer_confirmation", error: msg },
    });
  }

  // Si es entrega inmediata (o la fecha elegida ya pasó al momento del pago), entregar ahora
  if (isImmediate) {
    const { data: claimed } = await adminDb
      .from("course_gifts")
      .update({ delivery_sending_at: new Date().toISOString() })
      .eq("id", updated.id)
      .eq("status", "pagado")
      .is("delivered_at", null)
      .is("delivery_sending_at", null)
      .select("id")
      .maybeSingle();

    if (claimed) {
      try {
        await sendGiftRecipientDeliveryEmail({
          recipientName: updated.recipient_name,
          recipientEmail: updated.recipient_email,
          buyerName: updated.buyer_name,
          giftUrl: giftShareUrl,
          expiresAtIso,
        });
        const deliveredAt = new Date().toISOString();
        await adminDb
          .from("course_gifts")
          .update({
            status: "entregado",
            delivered_at: deliveredAt,
            delivery_sending_at: null,
            updated_at: deliveredAt,
          })
          .eq("id", updated.id);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error enviando regalo al destinatario";
        console.error("Gift recipient immediate email failed:", msg);
        await adminDb
          .from("course_gifts")
          .update({
            delivery_sending_at: null,
            last_email_error: `recipient_delivery: ${msg}`,
          })
          .eq("id", updated.id);
        await logGiftAudit({
          giftId: updated.id,
          actorType: "system",
          action: "email_error",
          details: { target: "recipient_delivery", error: msg },
        });
      }
    }
  }

  return { ok: true, giftId: updated.id, alreadyProcessed: false };
}

/**
 * Maneja reembolsos o contracargos de Mercado Pago sobre un regalo:
 * - Si no está activado: pasa a `anulado` y desactiva el cupón del comprador si no fue usado.
 * - Si ya fue activado: NO borra la inscripción automáticamente; marca revisión manual en admin.
 */
export async function handleGiftRefundOrChargeback(params: {
  commerceOrder: string;
  reason: string;
}) {
  const adminDb = createAdminClient();
  const { data: gift } = await adminDb
    .from("course_gifts")
    .select("id, status, activated_at")
    .eq("commerce_order", params.commerceOrder)
    .maybeSingle();

  if (!gift) return;

  const nowIso = new Date().toISOString();

  if (gift.status === "activado" || gift.activated_at) {
    await adminDb
      .from("course_gifts")
      .update({
        needs_manual_review: true,
        manual_review_reason: `Reembolso/contracargo tras activación (${params.reason})`,
        updated_at: nowIso,
      })
      .eq("id", gift.id);

    await logGiftAudit({
      giftId: gift.id,
      actorType: "webhook",
      action: "refund_after_activation_flagged",
      details: { reason: params.reason },
    });
    return;
  }

  await adminDb
    .from("course_gifts")
    .update({
      status: "anulado",
      cancelled_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", gift.id);

  await adminDb
    .from("gift_buyer_coupons")
    .update({ is_active: false })
    .eq("gift_id", gift.id)
    .is("used_at", null);

  await logGiftAudit({
    giftId: gift.id,
    actorType: "webhook",
    action: "gift_cancelled_by_refund",
    details: { reason: params.reason },
  });
}

/** Valida un cupón personal de comprador de regalo en el checkout normal. */
export async function validateBuyerGiftCoupon(code: string, buyerEmail?: string | null) {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode.startsWith("REG-")) return null;

  const adminDb = createAdminClient();
  const { data: coupon, error } = await adminDb
    .from("gift_buyer_coupons")
    .select("id, code, owner_email, discount_percentage, allow_stacking, is_active, used_at, expires_at")
    .eq("code", cleanCode)
    .maybeSingle();

  if (error || !coupon) {
    return { valid: false as const, message: "Código de cupón no válido" };
  }
  if (!coupon.is_active) {
    return { valid: false as const, message: "Este cupón está inactivo" };
  }
  if (coupon.used_at) {
    return { valid: false as const, message: "Este cupón ya fue utilizado" };
  }
  if (new Date(coupon.expires_at).getTime() <= Date.now()) {
    return { valid: false as const, message: "Este cupón ha vencido" };
  }
  if (buyerEmail && normalizeGiftEmail(buyerEmail) !== normalizeGiftEmail(coupon.owner_email)) {
    return {
      valid: false as const,
      message: "Este cupón es personal y corresponde al correo de quien compró el regalo",
    };
  }

  return {
    valid: true as const,
    code: coupon.code,
    discount_percentage: coupon.discount_percentage,
    id: coupon.id,
    allow_stacking: coupon.allow_stacking,
    applicable_courses: null,
    coupon_type: "regalo_comprador" as const,
  };
}

/** Marca un cupón personal de comprador como usado al aprobarse el pago. */
export async function markBuyerGiftCouponUsed(code: string, commerceOrder?: string | null) {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode.startsWith("REG-")) return false;
  const adminDb = createAdminClient();
  const { data } = await adminDb
    .from("gift_buyer_coupons")
    .update({
      used_at: new Date().toISOString(),
      used_commerce_order: commerceOrder ?? null,
    })
    .eq("code", cleanCode)
    .is("used_at", null)
    .eq("is_active", true)
    .select("id")
    .maybeSingle();
  return Boolean(data);
}

/** Ejecuta el batch completo del cron de regalos usando Supabase Admin + SES. */
export async function runGiftCronJob(): Promise<GiftCronSummary> {
  const adminDb = createAdminClient();

  return processGiftCronBatch({
    findDueDeliveries: async (nowIso) => {
      const staleBefore = new Date(Date.parse(nowIso) - 10 * 60 * 1000).toISOString();
      const { data } = await adminDb
        .from("course_gifts")
        .select(
          "id, status, buyer_name, buyer_email, recipient_name, recipient_email, token_ciphertext, scheduled_delivery_at, delivered_at, delivery_sending_at, reminder_14d_sent_at, expiry_30d_notice_sent_at, expires_at"
        )
        .eq("status", "pagado")
        .is("delivered_at", null)
        .lte("scheduled_delivery_at", nowIso)
        .or(`delivery_sending_at.is.null,delivery_sending_at.lt.${staleBefore}`)
        .limit(100);
      return (data || []) as CronGiftRow[];
    },
    claimDeliveryLock: async (giftId, nowIso, staleBeforeIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .update({ delivery_sending_at: nowIso })
        .eq("id", giftId)
        .eq("status", "pagado")
        .is("delivered_at", null)
        .or(`delivery_sending_at.is.null,delivery_sending_at.lt.${staleBeforeIso}`)
        .select("id")
        .maybeSingle();
      return Boolean(data);
    },
    markDelivered: async (giftId, nowIso) => {
      await adminDb
        .from("course_gifts")
        .update({
          status: "entregado",
          delivered_at: nowIso,
          delivery_sending_at: null,
          updated_at: nowIso,
        })
        .eq("id", giftId);
      await logGiftAudit({
        giftId,
        actorType: "cron",
        action: "gift_delivered",
      });
    },
    markDeliveryError: async (giftId, message) => {
      await adminDb
        .from("course_gifts")
        .update({
          delivery_sending_at: null,
          last_email_error: `cron_delivery: ${message}`,
        })
        .eq("id", giftId);
      await logGiftAudit({
        giftId,
        actorType: "cron",
        action: "email_error",
        details: { target: "cron_delivery", error: message },
      });
    },
    findDue14dReminders: async (cutoffIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .select(
          "id, status, buyer_name, buyer_email, recipient_name, recipient_email, token_ciphertext, scheduled_delivery_at, delivered_at, delivery_sending_at, reminder_14d_sent_at, expiry_30d_notice_sent_at, expires_at"
        )
        .in("status", ["entregado", "abierto"])
        .is("reminder_14d_sent_at", null)
        .not("delivered_at", "is", null)
        .lte("delivered_at", cutoffIso)
        .limit(100);
      return (data || []) as CronGiftRow[];
    },
    claim14dReminder: async (giftId, nowIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .update({ reminder_14d_sent_at: nowIso, updated_at: nowIso })
        .eq("id", giftId)
        .in("status", ["entregado", "abierto"])
        .is("reminder_14d_sent_at", null)
        .select("id")
        .maybeSingle();
      return Boolean(data);
    },
    findDue30dExpiryNotices: async (nowIso, windowEndIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .select(
          "id, status, buyer_name, buyer_email, recipient_name, recipient_email, token_ciphertext, scheduled_delivery_at, delivered_at, delivery_sending_at, reminder_14d_sent_at, expiry_30d_notice_sent_at, expires_at"
        )
        .in("status", ["pagado", "entregado", "abierto"])
        .is("expiry_30d_notice_sent_at", null)
        .gt("expires_at", nowIso)
        .lte("expires_at", windowEndIso)
        .limit(100);
      return (data || []) as CronGiftRow[];
    },
    claim30dExpiryNotice: async (giftId, nowIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .update({ expiry_30d_notice_sent_at: nowIso, updated_at: nowIso })
        .eq("id", giftId)
        .in("status", ["pagado", "entregado", "abierto"])
        .is("expiry_30d_notice_sent_at", null)
        .select("id")
        .maybeSingle();
      return Boolean(data);
    },
    expireOverdueGifts: async (nowIso) => {
      const { data } = await adminDb
        .from("course_gifts")
        .update({
          status: "expirado",
          expired_at: nowIso,
          updated_at: nowIso,
        })
        .in("status", ["pagado", "entregado", "abierto"])
        .lte("expires_at", nowIso)
        .select("id");
      return data?.length ?? 0;
    },
    sendRecipientDelivery: sendGiftRecipientDeliveryEmail,
    sendReminder14d: sendGiftReminder14dEmail,
    sendExpiry30d: sendGiftExpiry30dEmail,
  });
}

export function decryptTokenForGift(ciphertext: string | null | undefined): string | null {
  if (!ciphertext) return null;
  return decryptGiftToken(ciphertext);
}
