import { after, NextRequest, NextResponse } from "next/server";
import { normalizeReferralCode, referralCookieOptions } from "@/lib/referrals/cookie";
import { safeReferralDestination } from "@/lib/referrals/format";
import { getReferrerByCode } from "@/lib/referrals/queries";
import { recordReferralClick } from "@/lib/referrals/clicks";

const SLUG_RE = /^[a-z0-9-]{2,80}$/i;

function resolveTarget(searchParams: URLSearchParams): string {
  const curso = searchParams.get("curso")?.trim();
  if (curso && SLUG_RE.test(curso)) {
    return safeReferralDestination(`/cursos/${curso.toLowerCase()}`);
  }
  const pago = searchParams.get("pago")?.trim();
  if (pago && SLUG_RE.test(pago)) {
    return safeReferralDestination(`/pago?curso=${encodeURIComponent(pago.toLowerCase())}`);
  }
  return safeReferralDestination(searchParams.get("to"));
}

type Ctx = { params: Promise<{ code: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { code: rawCode } = await ctx.params;
  const code = normalizeReferralCode(rawCode);
  const destinationPath = resolveTarget(req.nextUrl.searchParams);

  const fallbackResponse = () => {
    const res = NextResponse.redirect(new URL("/cursos", req.url), 307);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  };

  if (!code) return fallbackResponse();

  try {
    const referrer = await getReferrerByCode(code);
    if (!referrer || referrer.status !== "active") {
      return fallbackResponse();
    }

    const targetUrl = new URL(destinationPath, req.url);
    const res = NextResponse.redirect(targetUrl, 307);
    const opts = referralCookieOptions();
    res.cookies.set(opts.name, referrer.referral_code, {
      maxAge: opts.maxAge,
      path: opts.path,
      sameSite: opts.sameSite,
      secure: opts.secure,
      httpOnly: false,
    });
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";

    after(async () => {
      await recordReferralClick({
        code: referrer.referral_code,
        landingPath: destinationPath,
        ip,
        userAgent,
      });
    });

    return res;
  } catch (err) {
    console.warn("[referrals] /r/[code] error:", err);
    return fallbackResponse();
  }
}
