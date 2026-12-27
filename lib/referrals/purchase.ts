import "server-only";
import type { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { TASAS_CAMBIO_PISO_USD, TIPO_CAMBIO_USD } from "@/config/paises";
import { calculateCommissionClp } from "./commission";
import { REFERRAL_COMMISSION_PERCENT, REFERRAL_COOKIE_NAME } from "./constants";
import { normalizeReferralCode } from "./cookie";
import {
  notifyAdminReferralPurchase,
  notifyAdminReferralRefundAlert,
  notifyReferralPurchaseToReferrer,
} from "./emails";
import { getReferrerByCode, writeAudit } from "./queries";

export type CheckoutReferralSource = "code" | "link" | "prior_touch";

export type ResolvedCheckoutReferral = {
  code: string;
  source: CheckoutReferralSource;
};

function isMissingV2ColumnError(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    msg.includes("order_id") ||
    msg.includes("payment_id") ||
    msg.includes("course_slugs") ||
    msg.includes("amount_clp") ||
    msg.includes("paid_amount") ||
    msg.includes("attributed_via") ||
    msg.includes("auto_confirmed") ||
    msg.includes("prospect_user_id") ||
    msg.includes("schema cache")
  );
}

/** Evita auto-referidos comparando user_id o email en minúsculas. */
export function isSelfReferral(
  referrer: { user_id: string; email: string },
  buyer: { userId?: string | null; email?: string | null }
): boolean {
  if (buyer.userId && referrer.user_id === buyer.userId) return true;
  const refEmail = (referrer.email || "").trim().toLowerCase();
  const buyEmail = (buyer.email || "").trim().toLowerCase();
  return Boolean(refEmail && buyEmail && refEmail === buyEmail);
}

/** Convierte un monto cobrado a CLP entero usando tasas configuradas del proyecto. */
export function toClpAmount(amount: number, currency: string): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const curr = (currency || "CLP").trim().toUpperCase();
  if (curr === "CLP") return Math.round(amount);
  if (curr === "USD") return Math.round(amount * TIPO_CAMBIO_USD);
  const fx = TASAS_CAMBIO_PISO_USD[curr];
  if (fx && fx.tasa > 0) {
    const usd = amount / fx.tasa;
    return Math.round(usd * TIPO_CAMBIO_USD);
  }
  return Math.round(amount);
}

/** Extrae el metadato de referido guardado dentro de `payments.payment_method`. */
export function extractReferralFromPaymentMethod(
  raw: unknown
): { code: string; source: string } | null {
  try {
    const parsed =
      typeof raw === "string" && raw.trim().startsWith("{")
        ? (JSON.parse(raw) as Record<string, unknown>)
        : raw && typeof raw === "object"
          ? (raw as Record<string, unknown>)
          : null;
    if (!parsed || !parsed.referral || typeof parsed.referral !== "object") return null;
    const ref = parsed.referral as { code?: unknown; source?: unknown };
    const code = normalizeReferralCode(typeof ref.code === "string" ? ref.code : null);
    if (!code) return null;
    const source = typeof ref.source === "string" ? ref.source : "link";
    return { code, source };
  } catch {
    return null;
  }
}

async function findPriorOpenReferralCode(
  userId?: string | null,
  buyerEmail?: string | null
): Promise<string | null> {
  const admin = createAdminClient();
  const email = buyerEmail?.trim().toLowerCase() || null;

  const lookupReferrerCode = async (referrerId: string): Promise<string | null> => {
    const { data: r } = await admin
      .from("referrers")
      .select("referral_code, status")
      .eq("id", referrerId)
      .maybeSingle();
    if (!r || r.status !== "active") return null;
    return String(r.referral_code);
  };

  if (userId) {
    const { data: byUser, error } = await admin
      .from("referrals")
      .select("referrer_id, status")
      .eq("prospect_user_id", userId)
      .in("status", ["submitted", "in_review", "qualified", "diagnosis_scheduled", "proposal_sent"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!error && byUser?.referrer_id) {
      return lookupReferrerCode(String(byUser.referrer_id));
    }
  }

  if (email) {
    const { data: byEmail, error } = await admin
      .from("referrals")
      .select("referrer_id, status")
      .ilike("prospect_email", email)
      .in("status", ["submitted", "in_review", "qualified", "diagnosis_scheduled", "proposal_sent"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!error && byEmail?.referrer_id) {
      return lookupReferrerCode(String(byEmail.referrer_id));
    }
  }

  return null;
}

/**
 * Resuelve el código de referido aplicable en el momento de crear una orden de pago.
 * Prioridad: (1) código manual enviado en body, (2) cookie pb_ref, (3) referido previo abierto.
 */
export async function resolveCheckoutReferralCode(params: {
  req: NextRequest;
  bodyCode?: unknown;
  userId?: string | null;
  buyerEmail?: string | null;
}): Promise<ResolvedCheckoutReferral | null> {
  try {
    const fromBody = normalizeReferralCode(
      typeof params.bodyCode === "string" ? params.bodyCode : null
    );
    const fromCookie = normalizeReferralCode(params.req.cookies.get(REFERRAL_COOKIE_NAME)?.value);

    const candidates: Array<{ code: string; source: CheckoutReferralSource }> = [];
    if (fromBody) candidates.push({ code: fromBody, source: "code" });
    if (fromCookie && fromCookie !== fromBody) candidates.push({ code: fromCookie, source: "link" });

    if (candidates.length === 0) {
      const priorCode = await findPriorOpenReferralCode(params.userId, params.buyerEmail);
      if (priorCode) candidates.push({ code: priorCode, source: "prior_touch" });
    }

    for (const candidate of candidates) {
      const referrer = await getReferrerByCode(candidate.code);
      if (!referrer || referrer.status !== "active") continue;
      if (isSelfReferral(referrer, { userId: params.userId, email: params.buyerEmail })) continue;
      return { code: referrer.referral_code, source: candidate.source };
    }
    return null;
  } catch (err) {
    console.warn("[referrals] resolveCheckoutReferralCode:", err);
    return null;
  }
}

export async function recordReferralPurchase(params: {
  orderId: string;
  paymentId?: string | null;
  userId?: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string | null;
  amountCharged: number;
  currency: string;
  courseSlugs: string[];
  courseTitles: string[];
  referralCode?: string | null;
  referralSource?: string | null;
  paymentMethodLabel?: string | null;
  isGift?: boolean;
}): Promise<{ attributed: boolean; reason?: string; commissionClp?: number }> {
  try {
    const orderId = (params.orderId || "").trim();
    if (!orderId) return { attributed: false, reason: "missing_order" };

    const admin = createAdminClient();
    const orderMarker = `[order:${orderId}]`;

    // Idempotencia: evitar doble registro entre webhook y /return.
    const byOrder = await admin
      .from("referrals")
      .select("id")
      .eq("order_id", orderId)
      .maybeSingle();
    if (!byOrder.error && byOrder.data) {
      return { attributed: false, reason: "already_recorded" };
    }
    if (byOrder.error && isMissingV2ColumnError(byOrder.error)) {
      const byNote = await admin
        .from("referrals")
        .select("id")
        .ilike("notes", `%${orderMarker}%`)
        .limit(1);
      if (byNote.data && byNote.data.length > 0) {
        return { attributed: false, reason: "already_recorded" };
      }
    }

    let code = normalizeReferralCode(params.referralCode);
    let source = params.referralSource || (code ? "link" : "prior_touch");

    if (!code) {
      code = await findPriorOpenReferralCode(params.userId, params.buyerEmail);
      source = "prior_touch";
    }
    if (!code) return { attributed: false, reason: "no_referral" };

    const referrer = await getReferrerByCode(code);
    if (!referrer || referrer.status !== "active") {
      return { attributed: false, reason: "invalid_referrer" };
    }
    if (isSelfReferral(referrer, { userId: params.userId, email: params.buyerEmail })) {
      return { attributed: false, reason: "self_referral" };
    }

    const dealAmountClp = toClpAmount(params.amountCharged, params.currency);
    if (dealAmountClp <= 0) return { attributed: false, reason: "zero_amount" };
    const commissionAmountClp = calculateCommissionClp(dealAmountClp, REFERRAL_COMMISSION_PERCENT);

    const emailNorm = (params.buyerEmail || "").trim().toLowerCase() || null;
    const courseLabel = params.courseTitles.filter(Boolean).join(", ") || "Curso ProgramBI";
    const kindLabel = params.isGift ? "Compra de regalo" : "Compra online";
    const methodLabel = params.paymentMethodLabel || "Pago online";
    const purchaseNote = `${kindLabel} confirmada: ${courseLabel} (${methodLabel}) ${orderMarker}`;

    // Buscar si ya existe una ficha para este comprador (lead o registro previo).
    let existingRow: { id: string; referrer_id: string; status: string } | null = null;
    if (params.userId) {
      const r = await admin
        .from("referrals")
        .select("id, referrer_id, status")
        .eq("prospect_user_id", params.userId)
        .limit(1);
      if (!r.error && r.data?.[0]) {
        existingRow = r.data[0] as { id: string; referrer_id: string; status: string };
      }
    }
    if (!existingRow && emailNorm) {
      const r = await admin
        .from("referrals")
        .select("id, referrer_id, status")
        .ilike("prospect_email", emailNorm)
        .order("created_at", { ascending: false })
        .limit(1);
      if (!r.error && r.data?.[0]) {
        existingRow = r.data[0] as { id: string; referrer_id: string; status: string };
      }
    }

    let referralId: string;

    if (existingRow) {
      // Una venta atribuida = una comisión por persona.
      if (existingRow.status === "won" || existingRow.status === "paid") {
        return { attributed: false, reason: "already_commissioned" };
      }

      const patch: Record<string, unknown> = {
        status: "won",
        order_id: orderId,
        payment_id: params.paymentId || null,
        course_slugs: params.courseSlugs,
        amount_clp: dealAmountClp,
        currency: params.currency || "CLP",
        paid_amount: params.amountCharged,
        attributed_via: source,
        auto_confirmed: true,
        notes: purchaseNote,
        prospect_user_id: params.userId || null,
      };
      if (params.buyerPhone) patch.prospect_phone = params.buyerPhone;

      let upd = await admin.from("referrals").update(patch).eq("id", existingRow.id);
      if (upd.error && isMissingV2ColumnError(upd.error)) {
        const fallbackPatch: Record<string, unknown> = {
          status: "won",
          notes: purchaseNote,
        };
        if (params.buyerPhone) fallbackPatch.prospect_phone = params.buyerPhone;
        upd = await admin.from("referrals").update(fallbackPatch).eq("id", existingRow.id);
      }
      if (upd.error) {
        console.error("[referrals] purchase update:", upd.error.message);
        return { attributed: false, reason: "update_failed" };
      }
      referralId = existingRow.id;
    } else {
      const name = (params.buyerName || emailNorm?.split("@")[0] || "Comprador").trim();
      const row: Record<string, unknown> = {
        referrer_id: referrer.id,
        prospect_name: name,
        prospect_company: "Persona",
        prospect_role: params.isGift ? "Compró regalo" : "Compró online",
        prospect_email: emailNorm,
        prospect_phone: params.buyerPhone || null,
        prospect_user_id: params.userId || null,
        payment_id: params.paymentId || null,
        order_id: orderId,
        course_slugs: params.courseSlugs,
        amount_clp: dealAmountClp,
        currency: params.currency || "CLP",
        paid_amount: params.amountCharged,
        attributed_via: source,
        auto_confirmed: true,
        source: params.isGift ? "gift" : "purchase",
        status: "won",
        suggested_from_cookie: true,
        notes: purchaseNote,
      };

      let ins = await admin.from("referrals").insert(row).select("id").single();
      if (ins.error && isMissingV2ColumnError(ins.error)) {
        const fallbackRow: Record<string, unknown> = {
          referrer_id: referrer.id,
          prospect_name: name,
          prospect_company: "Persona",
          prospect_role: params.isGift ? "Compró regalo" : "Compró online",
          prospect_email: emailNorm,
          prospect_phone: params.buyerPhone || null,
          source: "form",
          status: "won",
          suggested_from_cookie: true,
          notes: purchaseNote,
        };
        ins = await admin.from("referrals").insert(fallbackRow).select("id").single();
      }
      if (ins.error || !ins.data) {
        if (ins.error?.code === "23505") {
          return { attributed: false, reason: "already_recorded" };
        }
        console.error("[referrals] purchase insert:", ins.error?.message);
        return { attributed: false, reason: "insert_failed" };
      }
      referralId = String(ins.data.id);
    }

    const commRow: Record<string, unknown> = {
      referral_id: referralId,
      deal_amount_clp: dealAmountClp,
      percent: REFERRAL_COMMISSION_PERCENT,
      commission_amount_clp: commissionAmountClp,
      status: "payable",
      order_id: orderId,
    };

    let commIns = await admin.from("referral_commissions").insert(commRow);
    if (commIns.error && isMissingV2ColumnError(commIns.error)) {
      delete commRow.order_id;
      commIns = await admin.from("referral_commissions").insert(commRow);
    }
    if (commIns.error && commIns.error.code !== "23505") {
      console.error("[referrals] commission auto insert:", commIns.error.message);
    }

    await writeAudit({
      actorId: params.userId ?? null,
      actorEmail: emailNorm,
      action: "referral.auto_purchase",
      entityType: "referral",
      entityId: referralId,
      meta: {
        orderId,
        referrerCode: referrer.referral_code,
        source,
        dealAmountClp,
        commissionAmountClp,
        courseSlugs: params.courseSlugs,
        isGift: Boolean(params.isGift),
      },
    });

    void notifyReferralPurchaseToReferrer({
      referrerName: referrer.name,
      referrerEmail: referrer.email,
      prospectName: params.buyerName || "Un referido",
      courseLabel,
      commissionClp: commissionAmountClp,
      hasBank: referrer.has_bank,
    });

    void notifyAdminReferralPurchase({
      referrerName: referrer.name,
      referrerCode: referrer.referral_code,
      prospectName: params.buyerName || "Comprador",
      prospectEmail: emailNorm || "",
      courseLabel,
      orderId,
      dealAmountClp,
      commissionClp: commissionAmountClp,
      isGift: params.isGift,
    });

    return { attributed: true, commissionClp: commissionAmountClp };
  } catch (err) {
    console.error("[referrals] recordReferralPurchase:", err);
    return { attributed: false, reason: "unexpected_error" };
  }
}

export async function handleReferralRefund(params: {
  orderId: string;
  reason: string;
}): Promise<void> {
  try {
    const orderId = (params.orderId || "").trim();
    if (!orderId) return;
    const admin = createAdminClient();

    let referralRow: { id: string; referrer_id: string; status: string } | null = null;
    const r = await admin
      .from("referrals")
      .select("id, referrer_id, status")
      .eq("order_id", orderId)
      .maybeSingle();

    if (!r.error && r.data) {
      referralRow = r.data as { id: string; referrer_id: string; status: string };
    } else if (r.error && isMissingV2ColumnError(r.error)) {
      const fallback = await admin
        .from("referrals")
        .select("id, referrer_id, status")
        .ilike("notes", `%[order:${orderId}]%`)
        .limit(1);
      if (fallback.data?.[0]) {
        referralRow = fallback.data[0] as { id: string; referrer_id: string; status: string };
      }
    }

    if (!referralRow) return;

    const { data: comm } = await admin
      .from("referral_commissions")
      .select("id, status, commission_amount_clp")
      .eq("referral_id", referralRow.id)
      .maybeSingle();

    if (!comm) return;

    if (comm.status === "payable" || comm.status === "accrued") {
      await admin
        .from("referral_commissions")
        .update({
          status: "clawed_back",
          clawback_at: new Date().toISOString(),
          clawback_reason: `Reembolso automático (${params.reason})`,
        })
        .eq("id", comm.id);
      await admin.from("referrals").update({ status: "clawback" }).eq("id", referralRow.id);
      await writeAudit({
        action: "commission.auto_clawback",
        entityType: "commission",
        entityId: comm.id,
        meta: { orderId, reason: params.reason },
      });
    } else if (comm.status === "paid") {
      const { data: ref } = await admin
        .from("referrers")
        .select("name")
        .eq("id", referralRow.referrer_id)
        .maybeSingle();

      await writeAudit({
        action: "referral.refund_alert",
        entityType: "commission",
        entityId: comm.id,
        meta: { orderId, reason: params.reason, alreadyPaid: true },
      });
      void notifyAdminReferralRefundAlert({
        orderId,
        reason: params.reason,
        referrerName: ref?.name || "Referidor",
        commissionClp: Number(comm.commission_amount_clp || 0),
      });
    }
  } catch (err) {
    console.error("[referrals] handleReferralRefund:", err);
  }
}
