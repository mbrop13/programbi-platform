import { createAdminClient } from "@/lib/supabase/server";
import { normalizeReferralCode } from "./cookie";
import { notifyAdminReferral } from "./emails";
import { getReferrerByCode } from "./queries";

function isMissingColumnError(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    msg.includes("attributed_via") ||
    msg.includes("schema cache")
  );
}

/** Deja en el panel a quien llegó con el link y dejó sus datos (cotización o temario). */
export async function recordOpenReferral(params: {
  code: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  role?: string | null;
}): Promise<void> {
  const code = normalizeReferralCode(params.code);
  if (!code) return;

  const referrer = await getReferrerByCode(code);
  if (!referrer || referrer.status !== "active") return;

  const email = params.email?.trim().toLowerCase() || null;
  // Bloqueo de auto-referido por email
  if (email && referrer.email.trim().toLowerCase() === email) return;

  const admin = createAdminClient();
  if (email) {
    const { data: existing } = await admin
      .from("referrals")
      .select("id")
      .ilike("prospect_email", email)
      .limit(1);
    if (existing && existing.length > 0) return;
  }

  const company = params.company?.trim() || "Persona";
  const name = params.name.trim() || email?.split("@")[0] || "Contacto";
  const row: Record<string, unknown> = {
    referrer_id: referrer.id,
    prospect_name: name,
    prospect_company: company,
    prospect_role: params.role?.trim() || "Dejó sus datos",
    prospect_email: email,
    prospect_phone: params.phone || null,
    source: "lead",
    status: "submitted",
    suggested_from_cookie: true,
    attributed_via: "lead",
    notes: "Dejó sus datos con tu link (sin registro obligatorio).",
  };

  let { error } = await admin.from("referrals").insert(row);
  if (error && isMissingColumnError(error)) {
    delete row.attributed_via;
    row.source = "form";
    ({ error } = await admin.from("referrals").insert(row));
  }
  if (error) {
    console.warn("[referrals] open lead:", error.message);
    return;
  }

  void notifyAdminReferral({
    referrerName: referrer.name,
    referrerCode: referrer.referral_code,
    prospectName: name,
    prospectEmail: email,
    signedUp: false,
  });
}
