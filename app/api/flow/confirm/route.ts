import { NextRequest, NextResponse } from "next/server";
import { getFlowPaymentStatus, flowStatusToString, FLOW_STATUS } from "@/lib/flow/client";
import { createAdminClient } from "@/lib/supabase/server";
import { mergePaymentMethodMetadata } from "@/lib/pago/confirmacion-token";
import { cumplirOrdenFlow } from "@/lib/pago/cumplir-flow";
import { isFlowTrustedSource } from "@/lib/security/webhook-signature";

/**
 * Flow calls this webhook POST with { token } after payment is processed.
 * We verify the status, update payment record, and auto-enroll if paid.
 */
export async function POST(req: NextRequest) {
  try {
    // CR-4 (OWASP ASVS L3): validate the request origin before trusting the
    // token. Without this, anyone could POST a known/auctioned token and
    // trigger enrollments or payment updates.
    if (!isFlowTrustedSource(req)) {
      console.warn("⚠️ Flow confirm rejected: untrusted source");
      return NextResponse.json({ error: "Untrusted source" }, { status: 401 });
    }

    const formData = await req.formData();
    const token = formData.get("token") as string;

    if (!token) {
      console.error("Flow confirm: no token received");
      return NextResponse.json({ error: "Token requerido" }, { status: 400 });
    }

    // Get payment status from Flow
    const flowStatus = await getFlowPaymentStatus(token);
    
    console.log("Flow payment status:", flowStatus.status, "| order:", flowStatus.commerceOrder);

    const supabase = createAdminClient();

    // Find our payment record (include payment_method)
    const { data: payment } = await supabase
      .from("payments")
      .select("id, user_id, course_id, status, amount, flow_order, payment_method")
      .eq("flow_order", flowStatus.commerceOrder)
      .single();

    if (!payment) {
      console.error("Payment not found for order:", flowStatus.commerceOrder);
      return NextResponse.json({ error: "Pago no encontrado" }, { status: 404 });
    }

    // Already processed?
    if (payment.status === "paid") {
      return NextResponse.json({ message: "Already processed" });
    }

    const newStatus = flowStatusToString(flowStatus.status);

    if (flowStatus.status === FLOW_STATUS.PAID) {
      await cumplirOrdenFlow(payment, flowStatus);
    } else {
      // Update payment record (preserving cart/country/currency JSON alongside method)
      await supabase.from("payments").update({
        status: newStatus,
        flow_status: flowStatus.status,
        payment_method: mergePaymentMethodMetadata(
          payment.payment_method,
          flowStatus.paymentData?.media || "Flow"
        ),
        paid_at: null,
      }).eq("id", payment.id).neq("status", "paid");
    }

    return NextResponse.json({ message: "OK", status: newStatus });

  } catch (error: any) {
    console.error("Flow confirm webhook error:", error);
    const isProd = process.env.NODE_ENV === "production";
    return NextResponse.json(
      { error: isProd ? "Error procesando confirmación" : (error.message || "Error procesando confirmación") },
      { status: 500 }
    );
  }
}
