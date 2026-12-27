import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { normalizeReferralCode } from "@/lib/referrals/cookie";
import { recordReferralClick } from "@/lib/referrals/clicks";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";

  const rl = await rateLimit(`referral-click:${ip}`, {
    maxRequests: 30,
    windowSeconds: 600,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { code?: unknown; path?: unknown } | null;
  const code = normalizeReferralCode(typeof body?.code === "string" ? body.code : null);
  if (!code) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const landingPath = typeof body?.path === "string" ? body.path : "/cursos";
  const userAgent = req.headers.get("user-agent") || "unknown";

  await recordReferralClick({ code, landingPath, ip, userAgent });
  return NextResponse.json({ ok: true });
}
