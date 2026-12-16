import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isCurrentUserAdmin } from "@/lib/supabase/comunidad";
import { decryptGiftToken } from "@/lib/regalos/tokens";
import { buildGiftShareUrl } from "@/lib/regalos/validation";
import {
  buildGiftCertificateSignedUrl,
  buildGiftCorrectEmailSignedUrl,
  logGiftAudit,
} from "@/lib/regalos/service";
import {
  sendGiftBuyerConfirmationEmail,
  sendGiftRecipientDeliveryEmail,
} from "@/lib/regalos/emails";

const bodySchema = z.object({
  target: z.enum(["buyer", "recipient"]),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Solo administradores" }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Destino inválido" }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const { data: gift } = await adminDb
    .from("course_gifts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!gift || gift.status === "pendiente_pago" || gift.status === "anulado") {
    return NextResponse.json(
      { error: "No se puede reenviar correo para un regalo pendiente o anulado." },
      { status: 400 }
    );
  }

  const rawToken = gift.token_ciphertext ? decryptGiftToken(gift.token_ciphertext) : null;
  if (!rawToken || !gift.expires_at) {
    return NextResponse.json({ error: "Token de regalo no disponible." }, { status: 409 });
  }

  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  const giftUrl = buildGiftShareUrl(rawToken, "email");

  try {
    if (parsed.data.target === "buyer") {
      const { data: coupon } = await adminDb
        .from("gift_buyer_coupons")
        .select("code, discount_percentage, expires_at")
        .eq("gift_id", gift.id)
        .maybeSingle();

      await sendGiftBuyerConfirmationEmail({
        buyerName: gift.buyer_name,
        buyerEmail: gift.buyer_email,
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        courseTitle: gift.course_title,
        levelName: gift.level_name,
        commerceOrder: gift.commerce_order,
        giftUrl,
        certificateUrl: buildGiftCertificateSignedUrl(gift.id),
        correctEmailUrl: buildGiftCorrectEmailSignedUrl(gift.id),
        scheduledDeliveryAtIso: gift.scheduled_delivery_at,
        isImmediateDelivery: Boolean(gift.delivered_at),
        expiresAtIso: gift.expires_at,
        buyerCouponCode: coupon?.code || null,
        buyerCouponDiscountPct: coupon?.discount_percentage || null,
        buyerCouponExpiresAtIso: coupon?.expires_at || null,
      });

      await adminDb
        .from("course_gifts")
        .update({ buyer_email_sent_at: new Date().toISOString(), last_email_error: null })
        .eq("id", gift.id);
    } else {
      await sendGiftRecipientDeliveryEmail({
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        buyerName: gift.buyer_name,
        giftUrl,
        expiresAtIso: gift.expires_at,
      });

      const updates: Record<string, unknown> = { last_email_error: null };
      if (gift.status === "pagado") {
        updates.status = "entregado";
        updates.delivered_at = new Date().toISOString();
      }
      await adminDb.from("course_gifts").update(updates).eq("id", gift.id);
    }

    await logGiftAudit({
      giftId: gift.id,
      actorType: "admin",
      actorId: authData.user?.id ?? null,
      actorLabel: authData.user?.email ?? "admin",
      action: `admin_resend_${parsed.data.target}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error enviando correo";
    await adminDb
      .from("course_gifts")
      .update({ last_email_error: `admin_resend_${parsed.data.target}: ${msg}` })
      .eq("id", gift.id);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
