import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  GIFT_VERIFIED_COOKIE_NAME,
  hashGiftToken,
  signGiftVerifiedCookie,
} from "@/lib/regalos/tokens";
import {
  emailsMatchStrict,
  maskEmailForLog,
  verifyGiftSchema,
} from "@/lib/regalos/validation";
import { logGiftAudit } from "@/lib/regalos/service";
import { sendGiftOpenedBuyerEmail } from "@/lib/regalos/emails";
import { getAllActiveSchedules, type CourseSchedule } from "@/lib/data/course-schedules";

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = await rateLimit(`gift-verify-ip:${ip}`, {
      maxRequests: 20,
      windowSeconds: 3600,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const body = await req.json();
    const parsed = verifyGiftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ingresa un correo válido." },
        { status: 400 }
      );
    }

    const tokenHash = hashGiftToken(parsed.data.token);
    const tokenLimit = await rateLimit(`gift-verify-tok:${tokenHash}`, {
      maxRequests: 5,
      windowSeconds: 900,
    });
    if (!tokenLimit.allowed) {
      return rateLimitResponse(tokenLimit.retryAfterSeconds);
    }

    const adminDb = createAdminClient();
    const { data: gift } = await adminDb
      .from("course_gifts")
      .select("*")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (!gift || gift.status === "pendiente_pago" || gift.status === "anulado") {
      return NextResponse.json(
        {
          code: "unavailable",
          error: "Este regalo no está disponible en este momento.",
        },
        { status: 404 }
      );
    }

    const isExpiredByDate =
      gift.expires_at && new Date(gift.expires_at).getTime() <= Date.now();
    if (gift.status === "expirado" || (isExpiredByDate && gift.status !== "activado")) {
      return NextResponse.json(
        {
          code: "expired",
          error: "Este regalo superó su vigencia de 12 meses.",
        },
        { status: 410 }
      );
    }

    if (!emailsMatchStrict(parsed.data.email, gift.recipient_email)) {
      await logGiftAudit({
        giftId: gift.id,
        actorType: "recipient",
        actorLabel: maskEmailForLog(parsed.data.email),
        action: "verify_failed",
        details: { ip },
      });
      return NextResponse.json(
        {
          code: "email_mismatch",
          error:
            "No pudimos abrir el regalo con ese correo. Revisa que sea el mismo correo al que se envió.",
        },
        { status: 401 }
      );
    }

    // Marcar como abierto la primera vez (condicional) y avisar a quien regala una sola vez
    const nowIso = new Date().toISOString();
    if (!gift.opened_at && (gift.status === "pagado" || gift.status === "entregado")) {
      const { data: openedRow } = await adminDb
        .from("course_gifts")
        .update({
          status: "abierto",
          opened_at: nowIso,
          updated_at: nowIso,
        })
        .eq("id", gift.id)
        .is("opened_at", null)
        .select("id")
        .maybeSingle();

      if (openedRow) {
        await logGiftAudit({
          giftId: gift.id,
          actorType: "recipient",
          actorLabel: gift.recipient_email,
          action: "gift_opened",
        });

        try {
          await sendGiftOpenedBuyerEmail({
            buyerName: gift.buyer_name,
            buyerEmail: gift.buyer_email,
            recipientName: gift.recipient_name,
            courseTitle: gift.course_title,
          });
          await adminDb
            .from("course_gifts")
            .update({ buyer_opened_notified_at: new Date().toISOString() })
            .eq("id", gift.id)
            .is("buyer_opened_notified_at", null);
        } catch (err) {
          console.error("Error notifying buyer of gift open:", err);
        }
      }
    }

    // Cargar cohortes activas del curso fijo regalado
    const targetSlugs =
      gift.course_slug === "analisis-de-datos"
        ? ["sql-server", "power-bi", "python"]
        : [gift.course_slug];
    const { data: scheduleRows } = await adminDb
      .from("course_schedules")
      .select("id, course_slug, level_name, start_date, schedule_days, schedule_time, duration_hours, is_active")
      .in("course_slug", targetSlugs)
      .eq("is_active", true)
      .order("start_date", { ascending: true });

    const activeSchedules = getAllActiveSchedules((scheduleRows || []) as CourseSchedule[]);

    const res = NextResponse.json({
      ok: true,
      gift: {
        id: gift.id,
        status: gift.opened_at ? gift.status : "abierto",
        courseSlug: gift.course_slug,
        courseTitle: gift.course_title,
        levelName: gift.level_name,
        buyerName: gift.buyer_name,
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        personalMessage: gift.personal_message,
        expiresAt: gift.expires_at,
        activatedAt: gift.activated_at,
        selectedStartDate: gift.selected_start_date,
        awaitingNextCohort: gift.awaiting_next_cohort,
      },
      schedules: activeSchedules,
    });

    res.cookies.set(GIFT_VERIFIED_COOKIE_NAME, signGiftVerifiedCookie(tokenHash), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 2 * 60 * 60,
    });

    return res;
  } catch (err) {
    console.error("POST /api/regalos/verify error:", err);
    return NextResponse.json({ error: "No pudimos verificar tu regalo." }, { status: 500 });
  }
}
