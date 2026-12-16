import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isCurrentUserAdmin } from "@/lib/supabase/comunidad";

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(req: NextRequest) {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Solo administradores" }, { status: 403 });
  }

  const { searchParams } = req.nextUrl;
  const status = searchParams.get("status")?.trim() || "all";
  const q = searchParams.get("q")?.trim().replace(/[%_,.()]/g, " ").slice(0, 80) || "";
  const format = searchParams.get("format")?.trim() || "json";

  const adminDb = createAdminClient();
  let query = adminDb
    .from("course_gifts")
    .select(
      "id, commerce_order, status, course_slug, course_title, level_name, pais, currency, amount, gift_discount_pct, buyer_name, buyer_email, buyer_whatsapp, recipient_name, recipient_email, is_self_gift, delivery_mode, scheduled_delivery_at, paid_at, delivered_at, opened_at, activated_at, expires_at, cancelled_at, needs_manual_review, manual_review_reason, last_email_error, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(300);

  if (status !== "all") {
    query = query.eq("status", status);
  }
  if (q) {
    query = query.or(
      `commerce_order.ilike.%${q}%,buyer_email.ilike.%${q}%,recipient_email.ilike.%${q}%,buyer_name.ilike.%${q}%,recipient_name.ilike.%${q}%`
    );
  }

  const { data: gifts, error } = await query;
  if (error) {
    console.error("GET /api/admin/regalos error:", error);
    return NextResponse.json({ error: "Error cargando regalos" }, { status: 500 });
  }

  const giftIds = (gifts || []).map((g) => g.id);
  const couponByGift = new Map<string, { code: string; used_at: string | null; is_active: boolean }>();

  if (giftIds.length > 0) {
    const { data: coupons } = await adminDb
      .from("gift_buyer_coupons")
      .select("gift_id, code, used_at, is_active")
      .in("gift_id", giftIds);
    for (const c of coupons || []) {
      couponByGift.set(c.gift_id, { code: c.code, used_at: c.used_at, is_active: c.is_active });
    }
  }

  const enriched = (gifts || []).map((g) => ({
    ...g,
    buyer_coupon: couponByGift.get(g.id) || null,
  }));

  if (format === "csv") {
    const headers = [
      "Orden",
      "Fecha compra",
      "Curso",
      "Nivel",
      "Estado",
      "Monto",
      "Moneda",
      "Comprador",
      "Correo comprador",
      "Destinatario",
      "Correo destinatario",
      "Entrega programada",
      "Entregado",
      "Abierto",
      "Activado",
      "Vence",
      "Cupón comprador",
      "Revisión manual",
    ];
    const rows = enriched.map((g) =>
      [
        g.commerce_order,
        g.created_at,
        g.course_title,
        g.level_name,
        g.status,
        g.amount,
        g.currency,
        g.buyer_name,
        g.buyer_email,
        g.recipient_name,
        g.recipient_email,
        g.scheduled_delivery_at,
        g.delivered_at || "",
        g.opened_at || "",
        g.activated_at || "",
        g.expires_at || "",
        g.buyer_coupon?.code || "",
        g.needs_manual_review ? g.manual_review_reason || "Sí" : "",
      ]
        .map(csvCell)
        .join(",")
    );
    const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");

    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    await adminDb.from("gift_audit_logs").insert({
      gift_id: null,
      actor_type: "admin",
      actor_id: authData.user?.id ?? null,
      actor_label: authData.user?.email ?? "admin",
      action: "admin_export_csv",
      details: { count: enriched.length, status, q },
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="regalos-programbi-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ gifts: enriched });
}
