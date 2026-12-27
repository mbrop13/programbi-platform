import { NextResponse } from "next/server";
import { requireReferralAdmin } from "@/lib/referrals/auth";
import { decryptBankDetails } from "@/lib/referrals/crypto";
import { writeAudit } from "@/lib/referrals/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireReferralAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  if (!id || id.length < 8) {
    return NextResponse.json({ error: "Referidor inválido." }, { status: 400 });
  }

  const { data, error } = await auth.data.admin
    .from("referrers")
    .select("id, name, bank_payload")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Referidor no encontrado." }, { status: 404 });
  }

  const bank = decryptBankDetails(data.bank_payload);

  // Auditamos el acceso sin registrar nunca el número de cuenta ni secretos bancarios.
  await writeAudit({
    actorId: auth.data.user.id,
    actorEmail: auth.data.user.email,
    action: "admin.view_bank",
    entityType: "referrer",
    entityId: id,
    meta: { hasBank: Boolean(bank) },
  });

  return NextResponse.json({ bank });
}
