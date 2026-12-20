import type { NextRequest } from "next/server";
import { AB_EXPERIMENTS } from "@/lib/ab/experiments";
import { attribution, deviceType } from "@/lib/ab/attribution";
import { applies, marketingPath } from "@/lib/ab/eligibility";
import { isRateLimited } from "@/lib/security/rate-limiter";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const skip = () => new Response(null, { status: 204 });
  if (req.nextUrl.hostname !== "www.programbi.com" || req.headers.get("origin") !== "https://www.programbi.com" ||
      !req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length")) > 4096) return skip();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (isRateLimited(ip, "ab_exposure", 60, 60000).limited) return skip();
  try {
    const body = await req.json();
    const exp = AB_EXPERIMENTS.find(e => e.id === body.experiment_id);
    const device = deviceType(body.device_type);
    if (!exp || !device || typeof body.pathname !== "string" || !applies(exp, marketingPath(body.pathname))) return skip();
    const fields = attribution(req.cookies, req.headers.get("user-agent"), undefined, exp);
    if (!fields?.ab_visitor_id) return skip();
    const { error } = await createAdminClient().from("ab_exposures").upsert({
      experiment_id: exp.id, visitor_id: fields.ab_visitor_id, variant: fields.ab_variant, device_type: device,
    }, { onConflict: "experiment_id,visitor_id", ignoreDuplicates: true });
    if (error) console.warn("[ab] exposure", error.code);
  } catch { /* Telemetría opcional. */ }
  return skip();
}
