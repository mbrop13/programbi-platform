import { NextResponse } from "next/server";
import { requireReferralAdmin } from "@/lib/referrals/auth";
import {
  isReferralSchemaV2Ready,
  listAdminReferrals,
  listLeadHints,
  referralsSetupErrorMessage,
} from "@/lib/referrals/queries";

export async function GET(req: Request) {
  const auth = await requireReferralAdmin();
  if (!auth.ok) return auth.response;
  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status") || undefined;
    const [referrals, hints, schemaV2Ready] = await Promise.all([
      listAdminReferrals(status),
      listLeadHints(),
      isReferralSchemaV2Ready(),
    ]);
    return NextResponse.json({ referrals, hints, schemaV2Ready });
  } catch (err) {
    console.error("admin intros:", err);
    return NextResponse.json({ error: referralsSetupErrorMessage(err) }, { status: 500 });
  }
}
