import { NextRequest, NextResponse } from "next/server";
import { getFlowPaymentStatus, FLOW_STATUS } from "@/lib/flow/client";
import { createAdminClient } from "@/lib/supabase/server";
import { signOrderConfirmationToken } from "@/lib/pago/confirmacion-token";
import { cumplirOrdenFlow } from "@/lib/pago/cumplir-flow";

/**
 * Flow redirects user here after payment.
 * Uses admin client (service role) — user cookies are NOT preserved
 * during Flow's redirect chain. Fulfilment lives in lib/pago/cumplir-flow.
 */
async function handleReturn(req: NextRequest, token: string | null) {
  if (!token) {
    return NextResponse.redirect(new URL("/pago/confirmacion?payment=error", req.url));
  }

  try {
    // 1. Get status from Flow
    const flowStatus = await getFlowPaymentStatus(token);
    console.log("📦 Flow return status:", flowStatus.status, "| order:", flowStatus.commerceOrder);

    if (flowStatus.status !== FLOW_STATUS.PAID) {
      const statusMap: Record<number, string> = {
        [FLOW_STATUS.REJECTED]: "rejected",
        [FLOW_STATUS.CANCELLED]: "cancelled",
      };
      const label = statusMap[flowStatus.status] || "pending";
      const failUrl = new URL("/pago/confirmacion", req.url);
      failUrl.searchParams.set("payment", label);
      if (flowStatus.commerceOrder) failUrl.searchParams.set("order", flowStatus.commerceOrder);
      return NextResponse.redirect(failUrl);
    }

    // 2. Payment is PAID — fulfil the order (only once, shared with the webhook)
    const supabase = createAdminClient();

    const { data: payment } = await supabase
      .from("payments")
      .select("id, user_id, course_id, status, amount, flow_order, payment_method")
      .eq("flow_order", flowStatus.commerceOrder)
      .maybeSingle();

    let cartItems: Array<{ slug?: string }> = [];
    let courseSlug: string | null = null;

    if (payment) {
      await cumplirOrdenFlow(payment, flowStatus);

      try {
        if (payment.payment_method?.startsWith("{")) {
          cartItems = JSON.parse(payment.payment_method).items || [];
        }
      } catch { /* ignore parse errors */ }

      if (payment.course_id) {
        const { data: course } = await supabase.from("courses").select("slug").eq("id", payment.course_id).single();
        courseSlug = course?.slug || null;
      }
    } else {
      console.error("❌ Flow return: payment not found for order", flowStatus.commerceOrder);
    }

    const successUrl = new URL("/pago/confirmacion", req.url);
    successUrl.searchParams.set("payment", "success");
    const finalOrderId = flowStatus.commerceOrder || payment?.flow_order || "";
    if (finalOrderId) {
      successUrl.searchParams.set("order", finalOrderId);
      successUrl.searchParams.set("sig", signOrderConfirmationToken(finalOrderId));
    }
    successUrl.searchParams.set("moneda", "CLP");
    const totalAmount = payment?.amount ?? flowStatus.amount;
    if (totalAmount != null) successUrl.searchParams.set("valor", String(totalAmount));
    const slugs = [
      ...cartItems.map((i: { slug?: string }) => i.slug).filter(Boolean),
      ...(courseSlug ? [courseSlug] : []),
    ];
    if (slugs.length > 0) {
      successUrl.searchParams.set("cursos", Array.from(new Set(slugs)).join(","));
    }
    return NextResponse.redirect(successUrl);

  } catch (error: any) {
    console.error("❌ Flow return error:", error.message);
    return NextResponse.redirect(new URL("/pago/confirmacion?payment=error", req.url));
  }
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  return handleReturn(req, token);
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const token = formData.get("token") as string;
    return handleReturn(req, token);
  } catch {
    const token = req.nextUrl.searchParams.get("token");
    return handleReturn(req, token);
  }
}
