import "server-only";
import { FLOW_STATUS } from "@/lib/flow/client";
import { createAdminClient } from "@/lib/supabase/server";
import { mergePaymentMethodMetadata } from "@/lib/pago/confirmacion-token";
import { sendPaymentConfirmation, sendNewPurchaseNotificationToAdmin } from "@/lib/email/mailersend";
import { extractReferralFromPaymentMethod, recordReferralPurchase } from "@/lib/referrals/purchase";
import {
  readPaymentAttribution,
  runRowsWithAttributionFallback,
} from "@/lib/supabase/attribution";

export type PagoFlow = {
  id: string;
  user_id: string | null;
  course_id: string | null;
  status: string | null;
  amount: number | null;
  flow_order: string;
  payment_method: string | null;
};

function parseJson(raw: unknown): any {
  try {
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

/**
 * Cumple una orden de Flow ya confirmada como pagada. La usan el retorno y el
 * webhook: solo quien logra marcarla como `paid` inscribe, cuenta el cupón y
 * envía los correos.
 */
export async function cumplirOrdenFlow(payment: PagoFlow, flowStatus: any): Promise<void> {
  const supabase = createAdminClient();
  const media = flowStatus.paymentData?.media || "Flow";

  const { data: claimed, error: claimErr } = await supabase
    .from("payments")
    .update({
      status: "paid",
      flow_status: FLOW_STATUS.PAID,
      payment_method: mergePaymentMethodMetadata(payment.payment_method, media),
      paid_at: new Date().toISOString(),
    })
    .eq("id", payment.id)
    .neq("status", "paid")
    .select("id")
    .maybeSingle();

  if (claimErr) throw new Error(claimErr.message);
  if (!claimed || !payment.user_id) return;

  const cart = payment.payment_method?.startsWith("{") ? parseJson(payment.payment_method) : null;
  const optional = parseJson(flowStatus.optional);
  let cartItems: any[] = cart?.items || [];
  let schedulingSlots: any[] = cart?.slots || [];
  const couponCode: string | null = cart?.couponCode || null;

  // Órdenes antiguas: el carrito venía en `optional`.
  if (cartItems.length === 0 && optional?.items) cartItems = parseJson(optional.items) || [];
  if (schedulingSlots.length === 0 && optional?.scheduling_slots) {
    schedulingSlots = parseJson(optional.scheduling_slots) || [];
  }
  const bumpSelections: any[] = parseJson(optional?.bumpSelections) || [];

  let mainCourse: { slug: string; title: string } | null = null;
  if (payment.course_id) {
    const { data } = await supabase.from("courses").select("slug, title").eq("id", payment.course_id).single();
    mainCourse = data;
  }

  // Inscripciones
  const slugs = new Set<string>(
    [...cartItems, ...(Array.isArray(bumpSelections) ? bumpSelections : [])]
      .map((item: any) => item?.slug)
      .filter(Boolean)
  );
  if (mainCourse?.slug) slugs.add(mainCourse.slug);
  else if (slugs.size === 0 && optional?.courseSlug) slugs.add(optional.courseSlug);

  if (slugs.size > 0) {
    const paymentAttr = await readPaymentAttribution(supabase, { id: payment.id });
    const rows = Array.from(slugs).map((slug) => ({
      user_id: payment.user_id,
      course_slug: slug,
      status: "active",
      access_type: "full",
      ...paymentAttr,
    }));
    const { error: enrollErr } = await runRowsWithAttributionFallback(rows, (payload) =>
      supabase.from("enrollments").upsert(payload, { onConflict: "user_id,course_slug" }),
    );
    if (enrollErr) console.error("❌ Enrollment error:", enrollErr);
  }

  if (couponCode) {
    try {
      const { incrementCouponUsedCount } = await import("@/lib/coupons/usage");
      await incrementCouponUsedCount(couponCode, payment.flow_order);
    } catch (couponErr) {
      console.error("❌ Error incrementing coupon used count:", couponErr);
    }
  }

  if (schedulingSlots.length > 0) {
    await supabase.from("asesoria_slots").update({ status: "booked" }).eq("flow_order", payment.flow_order);
  }

  // Correos
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email, phone")
      .eq("id", payment.user_id)
      .single();

    const name = profile?.full_name || "Estudiante";
    const email = profile?.email || flowStatus.payer || "";
    if (!email) {
      console.warn(`⚠️ Could not send confirmation email: Missing email address for user ${payment.user_id}`);
      return;
    }

    let courses = cartItems.map((item: any) => ({
      slug: item.slug,
      title: item.title,
      levelName: item.levelName,
      price: item.pricePerUnit * item.quantity,
      selectedStartDate: item.selectedStartDate || null,
    }));
    if (courses.length === 0 && mainCourse) {
      courses = [{
        slug: mainCourse.slug,
        title: mainCourse.title,
        levelName: "Básico",
        price: payment.amount || 0,
        selectedStartDate: null,
      }];
    }

    const orderId = payment.flow_order;
    const totalPaid = payment.amount || flowStatus.amount;
    await sendPaymentConfirmation({
      name, email, courses, orderId, totalPaid, paymentMethod: media, pais: "cl", currency: "CLP",
    });

    try {
      await sendNewPurchaseNotificationToAdmin({
        name, email, phone: profile?.phone || "", courses, orderId, totalPaid, paymentMethod: media,
      });
    } catch (adminEmailErr) {
      console.error("❌ Error sending admin purchase notification:", adminEmailErr);
    }

    try {
      const refMeta = extractReferralFromPaymentMethod(payment.payment_method);
      await recordReferralPurchase({
        orderId,
        paymentId: payment.id,
        userId: payment.user_id,
        buyerName: name,
        buyerEmail: email,
        buyerPhone: profile?.phone || null,
        amountCharged: Number(totalPaid || 0),
        currency: "CLP",
        courseSlugs: courses.map((c) => c.slug).filter(Boolean),
        courseTitles: courses.map((c) => c.title).filter(Boolean),
        referralCode: refMeta?.code ?? null,
        referralSource: refMeta?.source ?? null,
        paymentMethodLabel: media,
      });
    } catch (refErr) {
      console.error("❌ Referral attribution error (Flow):", refErr);
    }
  } catch (emailErr) {
    console.error("❌ Error sending confirmation email (Flow):", emailErr);
  }
}
