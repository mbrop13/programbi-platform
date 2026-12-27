import { NextResponse } from "next/server";
import { requireReferralAdmin } from "@/lib/referrals/auth";
import { countClicksByReferrerMap } from "@/lib/referrals/clicks";
import { listAdminReferrers, referralsSetupErrorMessage } from "@/lib/referrals/queries";

export async function GET() {
  const auth = await requireReferralAdmin();
  if (!auth.ok) return auth.response;
  try {
    const [referrers, clicksMap] = await Promise.all([
      listAdminReferrers(),
      countClicksByReferrerMap(),
    ]);
    return NextResponse.json({
      referrers: referrers.map((r) => ({ ...r, clicks: clicksMap.get(r.id) || 0 })),
    });
  } catch (err) {
    console.error("admin referidores:", err);
    return NextResponse.json({ error: referralsSetupErrorMessage(err) }, { status: 500 });
  }
}
