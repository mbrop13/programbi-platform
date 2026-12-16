import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { decryptGiftToken, verifyGiftActionToken } from "@/lib/regalos/tokens";
import {
  buildGiftShareUrl,
  correctRecipientEmailSchema,
  normalizeGiftEmail,
} from "@/lib/regalos/validation";
import { logGiftAudit } from "@/lib/regalos/service";
import { sendGiftRecipientDeliveryEmail } from "@/lib/regalos/emails";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "unknown";
    const rl = await rateLimit(`gift-correct-email:${ip}`, {
      maxRequests: 8,
      windowSeconds: 900,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSeconds);
    }

    const body = await req.json();
    const parsed = correctRecipientEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const { giftId, sig, recipientEmail } = parsed.data;
    if (!verifyGiftActionToken(giftId, "edit_recipient", sig)) {
      return NextResponse.json(
        { error: "El enlace para corregir el correo es inválido o venció." },
        { status: 403 }
      );
    }

    const adminDb = createAdminClient();
    const { data: gift } = await adminDb
      .from("course_gifts")
      .select("*")
      .eq("id", giftId)
      .maybeSingle();

    if (!gift) {
      return NextResponse.json({ error: "Regalo no encontrado." }, { status: 404 });
    }

    if (gift.opened_at || !["pagado", "entregado"].includes(gift.status)) {
      return NextResponse.json(
        {
          error:
            "Este regalo ya fue abierto o no admite cambios automáticos. Escríbenos por WhatsApp para ayudarte.",
        },
        { status: 409 }
      );
    }

    const nextEmail = normalizeGiftEmail(recipientEmail);
    const prevEmail = gift.recipient_email;

    const { error: updErr } = await adminDb
      .from("course_gifts")
      .update({
        recipient_email: nextEmail,
        is_self_gift: normalizeGiftEmail(gift.buyer_email) === nextEmail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", gift.id)
      .is("opened_at", null);

    if (updErr) {
      return NextResponse.json({ error: "No pudimos actualizar el correo." }, { status: 500 });
    }

    await logGiftAudit({
      giftId: gift.id,
      actorType: "buyer",
      actorLabel: gift.buyer_email,
      action: "recipient_email_corrected",
      details: { previous_email: prevEmail, new_email: nextEmail },
    });

    // Si ya había sido entregado al correo anterior, reenviar al nuevo correo
    if (gift.status === "entregado" && gift.token_ciphertext && gift.expires_at) {
      const token = decryptGiftToken(gift.token_ciphertext);
      if (token) {
        try {
          await sendGiftRecipientDeliveryEmail({
            recipientName: gift.recipient_name,
            recipientEmail: nextEmail,
            buyerName: gift.buyer_name,
            giftUrl: buildGiftShareUrl(token, "email"),
            expiresAtIso: gift.expires_at,
          });
        } catch (err) {
          console.error("Error resending gift after email correction:", err);
        }
      }
    }

    return NextResponse.json({ ok: true, recipientEmail: nextEmail });
  } catch (err) {
    console.error("POST /api/regalos/corregir-correo error:", err);
    return NextResponse.json({ error: "No pudimos actualizar el correo." }, { status: 500 });
  }
}
