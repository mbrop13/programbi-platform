import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyOrderConfirmationToken } from "@/lib/pago/confirmacion-token";
import { decryptGiftToken, verifyGiftActionToken } from "@/lib/regalos/tokens";
import { generateGiftCertificatePdf } from "@/lib/regalos/certificate-pdf";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const giftId = searchParams.get("gift")?.trim() || "";
    const sig = searchParams.get("sig")?.trim() || "";
    const order = searchParams.get("order")?.trim() || "";

    const adminDb = createAdminClient();
    let gift: {
      id: string;
      status: string;
      recipient_name: string;
      buyer_name: string;
      course_title: string;
      level_name: string | null;
      personal_message: string | null;
      token_ciphertext: string | null;
      expires_at: string | null;
      course_slug: string;
    } | null = null;

    if (giftId && sig && verifyGiftActionToken(giftId, "cert", sig)) {
      const { data } = await adminDb
        .from("course_gifts")
        .select(
          "id, status, recipient_name, buyer_name, course_title, level_name, personal_message, token_ciphertext, expires_at, course_slug"
        )
        .eq("id", giftId)
        .maybeSingle();
      gift = data;
    } else if (order && sig && verifyOrderConfirmationToken(order, sig)) {
      const { data } = await adminDb
        .from("course_gifts")
        .select(
          "id, status, recipient_name, buyer_name, course_title, level_name, personal_message, token_ciphertext, expires_at, course_slug"
        )
        .eq("commerce_order", order)
        .maybeSingle();
      gift = data;
    } else {
      return NextResponse.json({ error: "Enlace de certificado inválido o vencido." }, { status: 403 });
    }

    if (!gift || gift.status === "pendiente_pago" || gift.status === "anulado") {
      return NextResponse.json({ error: "Certificado no disponible." }, { status: 404 });
    }

    const rawToken = gift.token_ciphertext ? decryptGiftToken(gift.token_ciphertext) : null;
    if (!rawToken || !gift.expires_at) {
      return NextResponse.json({ error: "Certificado aún en preparación." }, { status: 409 });
    }

    const pdfBytes = generateGiftCertificatePdf({
      recipientName: gift.recipient_name,
      buyerName: gift.buyer_name,
      courseTitle: gift.course_title,
      levelName: gift.level_name,
      personalMessage: gift.personal_message,
      token: rawToken,
      expiresAtIso: gift.expires_at,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificado-regalo-${gift.course_slug}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (err) {
    console.error("GET /api/regalos/certificado error:", err);
    return NextResponse.json({ error: "No pudimos generar el certificado PDF." }, { status: 500 });
  }
}
