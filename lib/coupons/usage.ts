import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Cuenta el uso de un cupón al aprobarse un pago. No es una server action:
 * solo la llaman las rutas de pago.
 */
export async function incrementCouponUsedCount(code: string, commerceOrder?: string | null) {
  const adminDb = createAdminClient();
  const cleanCode = code.trim().toUpperCase();

  // Compare-and-swap: dos pagos simultáneos no pueden pisarse el contador.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: coupon, error: selectErr } = await adminDb
      .from("coupons")
      .select("id, used_count")
      .eq("code", cleanCode)
      .maybeSingle();

    if (selectErr || !coupon) {
      const { markBuyerGiftCouponUsed } = await import("@/lib/regalos/service");
      const marked = await markBuyerGiftCouponUsed(cleanCode, commerceOrder);
      if (!marked && selectErr) {
        console.error("Coupon not found for incrementing:", selectErr);
      }
      return;
    }

    const update = adminDb
      .from("coupons")
      .update({ used_count: (coupon.used_count || 0) + 1, updated_at: new Date().toISOString() })
      .eq("id", coupon.id);
    const guarded =
      coupon.used_count === null
        ? update.is("used_count", null)
        : update.eq("used_count", coupon.used_count);
    const { data: updated, error: updateErr } = await guarded.select("id").maybeSingle();

    if (updateErr) {
      console.error("Error updating coupon used count:", updateErr);
      return;
    }
    if (updated) return;
  }
  console.error("Coupon used count not updated after retries:", cleanCode);
}
