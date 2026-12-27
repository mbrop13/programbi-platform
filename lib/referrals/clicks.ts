import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { normalizeReferralCode } from "./cookie";
import { safeReferralDestination } from "./format";
import { getReferrerByCode } from "./queries";

function isMissingClicksTable(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  return (
    error.code === "42P01" ||
    msg.includes("referral_clicks") ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

function visitorHash(ip: string, userAgent: string, code: string, dayBucket: string): string {
  return createHash("sha256")
    .update(`${ip}|${userAgent.slice(0, 200)}|${dayBucket}|${code}`)
    .digest("hex");
}

/**
 * Registra una visita deduplicada por día (IP + UA + código).
 * Nunca guarda PII ni falla si la tabla referral_clicks aún no existe.
 */
export async function recordReferralClick(params: {
  code: string;
  landingPath?: string | null;
  ip?: string | null;
  userAgent?: string | null;
}): Promise<boolean> {
  const code = normalizeReferralCode(params.code);
  if (!code) return false;

  try {
    const referrer = await getReferrerByCode(code);
    if (!referrer || referrer.status !== "active") return false;

    const dayBucket = new Date().toISOString().slice(0, 10);
    const hash = visitorHash(
      (params.ip || "unknown").trim(),
      (params.userAgent || "unknown").trim(),
      referrer.referral_code,
      dayBucket
    );
    const landingPath = safeReferralDestination(params.landingPath || "/cursos");

    const admin = createAdminClient();
    const { error } = await admin.from("referral_clicks").insert({
      referrer_id: referrer.id,
      referral_code: referrer.referral_code,
      landing_path: landingPath,
      visitor_hash: hash,
      day_bucket: dayBucket,
    });

    if (error) {
      if (error.code === "23505" || isMissingClicksTable(error)) return false;
      console.warn("[referrals] click insert:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[referrals] recordReferralClick:", err);
    return false;
  }
}

export async function countClicksForReferrer(referrerId: string): Promise<number> {
  try {
    const admin = createAdminClient();
    const { count, error } = await admin
      .from("referral_clicks")
      .select("id", { count: "exact", head: true })
      .eq("referrer_id", referrerId);
    if (error) {
      if (!isMissingClicksTable(error)) {
        console.warn("[referrals] countClicks:", error.message);
      }
      return 0;
    }
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function countClicksByReferrerMap(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("referral_clicks").select("referrer_id");
    if (error || !data) return map;
    for (const row of data) {
      const id = String(row.referrer_id);
      map.set(id, (map.get(id) || 0) + 1);
    }
    return map;
  } catch {
    return map;
  }
}
