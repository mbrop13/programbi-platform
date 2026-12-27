import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { normalizeReferralCode } from "@/lib/referrals/cookie";
import { getReferrerByCode } from "@/lib/referrals/queries";

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";

  const rl = await rateLimit(`referral-resolve:${ip}`, {
    maxRequests: 30,
    windowSeconds: 600,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { valid: false, error: "Demasiados intentos. Intenta en unos minutos." },
      { status: 429 }
    );
  }

  const code = normalizeReferralCode(req.nextUrl.searchParams.get("code"));
  if (!code) {
    return NextResponse.json({ valid: false });
  }

  try {
    const referrer = await getReferrerByCode(code);
    if (!referrer || referrer.status !== "active") {
      return NextResponse.json({ valid: false });
    }
    const firstName = referrer.name.trim().split(/\s+/)[0] || "un miembro";
    return NextResponse.json({
      valid: true,
      code: referrer.referral_code,
      firstName,
    });
  } catch (err) {
    console.warn("[referrals] resolve:", err);
    return NextResponse.json({ valid: false });
  }
}
