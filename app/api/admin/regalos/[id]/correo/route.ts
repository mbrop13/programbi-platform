import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isCurrentUserAdmin } from "@/lib/supabase/comunidad";
import { normalizeGiftEmail } from "@/lib/regalos/validation";
import { logGiftAudit } from "@/lib/regalos/service";

const bodySchema = z.object({
  recipientEmail: z.string().trim().email("Correo inválido").max(254),
});

export async function PATCH(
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
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Correo inválido" },
      { status: 400 }
    );
  }

  const adminDb = createAdminClient();
  const { data: gift } = await adminDb
    .from("course_gifts")
    .select("id, recipient_email, buyer_email, opened_at, status")
    .eq("id", id)
    .maybeSingle();

  if (!gift) {
    return NextResponse.json({ error: "Regalo no encontrado" }, { status: 404 });
  }

  const nextEmail = normalizeGiftEmail(parsed.data.recipientEmail);
  const prevEmail = gift.recipient_email;

  const { error } = await adminDb
    .from("course_gifts")
    .update({
      recipient_email: nextEmail,
      is_self_gift: normalizeGiftEmail(gift.buyer_email) === nextEmail,
      updated_at: new Date().toISOString(),
    })
    .eq("id", gift.id);

  if (error) {
    return NextResponse.json({ error: "No se pudo actualizar el correo" }, { status: 500 });
  }

  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  await logGiftAudit({
    giftId: gift.id,
    actorType: "admin",
    actorId: authData.user?.id ?? null,
    actorLabel: authData.user?.email ?? "admin",
    action: "admin_recipient_email_corrected",
    details: { previous_email: prevEmail, new_email: nextEmail, was_opened: Boolean(gift.opened_at) },
  });

  return NextResponse.json({ ok: true, recipientEmail: nextEmail });
}
