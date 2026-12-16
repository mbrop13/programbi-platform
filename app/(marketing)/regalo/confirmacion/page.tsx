import type { Metadata } from "next";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { verifyOrderConfirmationToken } from "@/lib/pago/confirmacion-token";
import { decryptGiftToken, signGiftActionToken } from "@/lib/regalos/tokens";
import { buildGiftShareUrl } from "@/lib/regalos/validation";
import { buildGiftCertificateSignedUrl } from "@/lib/regalos/service";
import { tituloSeo } from "@/lib/seo";
import { GiftConfirmationClient } from "@/components/regalos/GiftConfirmationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Confirmación de regalo") },
  description: "Detalle de tu compra de regalo, certificado PDF y enlace único.",
  alternates: { canonical: "/regalo/confirmacion" },
  robots: { index: false, follow: false },
};

function firstParam(val: string | string[] | undefined): string {
  return typeof val === "string"
    ? val.trim()
    : Array.isArray(val)
      ? (val[0] ?? "").trim()
      : "";
}

function normalizeEstado(raw: string): "success" | "pending" | "rejected" | "cancelled" | "error" {
  const v = raw.toLowerCase();
  if (v === "success" || v === "pending" || v === "rejected" || v === "cancelled") return v;
  return "error";
}

export default async function RegaloConfirmacionPage({
  searchParams,
}: {
  searchParams: Promise<{
    payment?: string | string[];
    order?: string | string[];
    sig?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const estado = normalizeEstado(firstParam(query.payment));
  const orderId = firstParam(query.order);
  const sig = firstParam(query.sig);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const hasValidSig = Boolean(orderId && sig && verifyOrderConfirmationToken(orderId, sig));

  let giftData: {
    id: string;
    status: string;
    course_slug: string;
    course_title: string;
    level_name: string | null;
    buyer_user_id: string | null;
    buyer_name: string;
    recipient_name: string;
    recipient_email: string;
    token_ciphertext: string | null;
    scheduled_delivery_at: string;
    delivered_at: string | null;
    opened_at: string | null;
    expires_at: string | null;
  } | null = null;

  let buyerCoupon: {
    code: string;
    discountPercentage: number;
    expiresAtIso: string;
  } | null = null;

  if (orderId && (hasValidSig || user)) {
    const adminDb = createAdminClient();
    const { data: row } = await adminDb
      .from("course_gifts")
      .select(
        "id, status, course_slug, course_title, level_name, buyer_user_id, buyer_name, recipient_name, recipient_email, token_ciphertext, scheduled_delivery_at, delivered_at, opened_at, expires_at"
      )
      .eq("commerce_order", orderId)
      .maybeSingle();

    if (row && (hasValidSig || (user && row.buyer_user_id === user.id))) {
      giftData = row;
      const { data: couponRow } = await adminDb
        .from("gift_buyer_coupons")
        .select("code, discount_percentage, expires_at")
        .eq("gift_id", row.id)
        .maybeSingle();
      if (couponRow) {
        buyerCoupon = {
          code: couponRow.code,
          discountPercentage: couponRow.discount_percentage,
          expiresAtIso: couponRow.expires_at,
        };
      }
    }
  }

  const rawToken = giftData?.token_ciphertext ? decryptGiftToken(giftData.token_ciphertext) : null;
  const giftShareUrlCopy = rawToken ? buildGiftShareUrl(rawToken, "copy") : undefined;
  const giftShareUrlWhatsapp = rawToken ? buildGiftShareUrl(rawToken, "whatsapp") : undefined;
  const certificateUrl = giftData && rawToken ? buildGiftCertificateSignedUrl(giftData.id) : undefined;
  const canCorrectRecipientEmail = Boolean(
    giftData && !giftData.opened_at && ["pagado", "entregado"].includes(giftData.status)
  );
  const editRecipientSig =
    giftData && canCorrectRecipientEmail
      ? signGiftActionToken(giftData.id, "edit_recipient", 90 * 24 * 60 * 60)
      : null;

  return (
    <GiftConfirmationClient
      estado={estado}
      orderId={orderId}
      courseSlug={giftData?.course_slug}
      courseTitle={giftData?.course_title}
      levelName={giftData?.level_name}
      buyerName={giftData?.buyer_name}
      recipientName={giftData?.recipient_name}
      recipientEmail={giftData?.recipient_email}
      giftShareUrlCopy={giftShareUrlCopy}
      giftShareUrlWhatsapp={giftShareUrlWhatsapp}
      certificateUrl={certificateUrl}
      scheduledDeliveryAtIso={giftData?.scheduled_delivery_at}
      isImmediateDelivery={Boolean(giftData?.delivered_at)}
      expiresAtIso={giftData?.expires_at || undefined}
      buyerCoupon={buyerCoupon}
      editRecipientSig={editRecipientSig}
      giftId={giftData?.id}
      canCorrectRecipientEmail={canCorrectRecipientEmail}
    />
  );
}
