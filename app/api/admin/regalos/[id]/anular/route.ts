import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isCurrentUserAdmin } from "@/lib/supabase/comunidad";
import { logGiftAudit } from "@/lib/regalos/service";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Solo administradores" }, { status: 403 });
  }

  const { id } = await context.params;
  const adminDb = createAdminClient();
  const { data: gift } = await adminDb
    .from("course_gifts")
    .select("id, status, activated_at")
    .eq("id", id)
    .maybeSingle();

  if (!gift) {
    return NextResponse.json({ error: "Regalo no encontrado" }, { status: 404 });
  }

  const nowIso = new Date().toISOString();
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  const wasActivated = gift.status === "activado" || Boolean(gift.activated_at);

  await adminDb
    .from("course_gifts")
    .update({
      status: "anulado",
      cancelled_at: nowIso,
      needs_manual_review: wasActivated,
      manual_review_reason: wasActivated
        ? "Regalo anulado por admin después de activación (inscripción conservada para revisión)"
        : null,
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
    actorType: "admin",
    actorId: authData.user?.id ?? null,
    actorLabel: authData.user?.email ?? "admin",
    action: "admin_gift_cancelled",
    details: { was_activated: wasActivated },
  });

  return NextResponse.json({ ok: true, wasActivated });
}
