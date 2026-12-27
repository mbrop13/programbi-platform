import { insertAttributed } from "@/lib/ab/attribution";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  GIFT_VERIFIED_COOKIE_NAME,
  hashGiftToken,
  verifyGiftVerifiedCookie,
} from "@/lib/regalos/tokens";
import { activateGiftSchema, emailsMatchStrict } from "@/lib/regalos/validation";
import { logGiftAudit } from "@/lib/regalos/service";
import { sendGiftActivatedBuyerEmail } from "@/lib/regalos/emails";
import { formatScheduleDate } from "@/lib/data/course-schedules";
import {
  readPaymentAttribution,
  runWithAttributionFallback,
} from "@/lib/supabase/attribution";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json(
        { code: "auth_required", error: "Inicia sesión con el correo donde recibiste el regalo." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = activateGiftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos para activar el regalo." }, { status: 400 });
    }

    const tokenHash = hashGiftToken(parsed.data.token);
    const verifiedCookie = req.cookies.get(GIFT_VERIFIED_COOKIE_NAME)?.value;
    const hasCookie = verifyGiftVerifiedCookie(verifiedCookie, tokenHash);

    const adminDb = createAdminClient();
    const { data: gift } = await adminDb
      .from("course_gifts")
      .select("*")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (!gift || gift.status === "pendiente_pago" || gift.status === "anulado") {
      return NextResponse.json(
        { code: "unavailable", error: "Este regalo no está disponible." },
        { status: 404 }
      );
    }

    if (
      gift.status === "expirado" ||
      (gift.expires_at && new Date(gift.expires_at).getTime() <= Date.now() && gift.status !== "activado")
    ) {
      return NextResponse.json(
        { code: "expired", error: "Este regalo superó su vigencia de 12 meses." },
        { status: 410 }
      );
    }

    if (!emailsMatchStrict(user.email, gift.recipient_email)) {
      return NextResponse.json(
        {
          code: "wrong_email",
          error: "Este regalo es para otro correo. Inicia sesión con el correo al que se envió el regalo.",
        },
        { status: 403 }
      );
    }

    if (!hasCookie) {
      // Usuario autenticado con el correo exacto del destinatario también puede activar
      // aunque la cookie haya expirado, porque ya superó la verificación de identidad.
    }

    // Idempotencia: si ya fue activado, devolver estado actual sin duplicar
    if (gift.status === "activado") {
      return NextResponse.json({
        ok: true,
        alreadyActivated: true,
        courseSlug: gift.course_slug,
        courseTitle: gift.course_title,
        selectedStartDate: gift.selected_start_date,
        awaitingNextCohort: gift.awaiting_next_cohort,
      });
    }

    // Verificar si el destinatario ya está inscrito en ese mismo curso
    const { data: existingEnrollment } = await adminDb
      .from("enrollments")
      .select("id, status")
      .eq("user_id", user.id)
      .eq("course_slug", gift.course_slug)
      .maybeSingle();

    if (existingEnrollment && existingEnrollment.status === "active") {
      await adminDb
        .from("course_gifts")
        .update({
          needs_manual_review: true,
          manual_review_reason: "Destinatario ya tenía el curso activo al intentar activar",
          updated_at: new Date().toISOString(),
        })
        .eq("id", gift.id);

      await logGiftAudit({
        giftId: gift.id,
        actorType: "recipient",
        actorId: user.id,
        actorLabel: user.email,
        action: "activation_blocked_already_enrolled",
      });

      return NextResponse.json(
        {
          code: "already_enrolled",
          error: "Ya tienes este curso activo en tu cuenta.",
        },
        { status: 409 }
      );
    }

    const selectedStartDate = parsed.data.selectedStartDate?.trim() || null;
    const awaitingNextCohort = !selectedStartDate;
    const nowIso = new Date().toISOString();

    // Actualización condicional atómica para evitar doble activación concurrente
    const { data: claimedGift } = await adminDb
      .from("course_gifts")
      .update({
        status: "activado",
        activated_at: nowIso,
        opened_at: gift.opened_at || nowIso,
        activated_user_id: user.id,
        selected_start_date: selectedStartDate,
        awaiting_next_cohort: awaitingNextCohort,
        updated_at: nowIso,
      })
      .eq("id", gift.id)
      .in("status", ["pagado", "entregado", "abierto"])
      .select("id")
      .maybeSingle();

    if (!claimedGift) {
      return NextResponse.json({
        ok: true,
        alreadyActivated: true,
        courseSlug: gift.course_slug,
        courseTitle: gift.course_title,
      });
    }

    const paymentAttr = await readPaymentAttribution(adminDb, {
      id: gift.payment_id,
      flowOrder: gift.commerce_order,
    });

    // Inscribir exclusivamente en el curso comprado (nunca otro curso)
    const enrollmentRow: Record<string, unknown> = {
      user_id: user.id,
      course_slug: gift.course_slug,
      status: "active",
      access_type: "full",
      ...paymentAttr,
    };
    const { error: enrollErr } = await runWithAttributionFallback(enrollmentRow, (payload) =>
      adminDb.from("enrollments").upsert(payload, { onConflict: "user_id,course_slug" }),
    );

    if (enrollErr) {
      console.error("Gift enrollment error:", enrollErr);
      return NextResponse.json(
        { error: "No pudimos completar la inscripción. Contáctanos por WhatsApp." },
        { status: 500 }
      );
    }

    // Si no había cohorte seleccionada, registrar en course_leads para aviso de próxima fecha
    if (awaitingNextCohort) {
      try {
        const leadRow: Record<string, unknown> = {
          name: gift.recipient_name,
          email: gift.recipient_email,
          source_course: gift.course_slug,
          selected_courses: [gift.course_slug],
          lead_type: "avisame_proxima_fecha",
          message: `Regalo activado (${gift.commerce_order}) sin fecha próxima publicada`,
          ...paymentAttr,
        };
        await insertAttributed(req, leadRow, (row) =>
          runWithAttributionFallback(row, (payload) => adminDb.from("course_leads").insert(payload)),
        );
      } catch (leadErr) {
        console.error("Gift next-date lead insert error:", leadErr);
      }
    }

    await logGiftAudit({
      giftId: gift.id,
      actorType: "recipient",
      actorId: user.id,
      actorLabel: user.email,
      action: "gift_activated",
      details: {
        course_slug: gift.course_slug,
        selected_start_date: selectedStartDate,
        awaiting_next_cohort: awaitingNextCohort,
      },
    });

    const startDateLabel = selectedStartDate ? formatScheduleDate(selectedStartDate) : null;
    try {
      await sendGiftActivatedBuyerEmail({
        buyerName: gift.buyer_name,
        buyerEmail: gift.buyer_email,
        recipientName: gift.recipient_name,
        courseTitle: gift.course_title,
        startDateLabel,
      });
      await adminDb
        .from("course_gifts")
        .update({ buyer_activated_notified_at: new Date().toISOString() })
        .eq("id", gift.id)
        .is("buyer_activated_notified_at", null);
    } catch (emailErr) {
      console.error("Error sending buyer activation email:", emailErr);
    }

    return NextResponse.json({
      ok: true,
      alreadyActivated: false,
      courseSlug: gift.course_slug,
      courseTitle: gift.course_title,
      selectedStartDate,
      awaitingNextCohort,
    });
  } catch (err) {
    console.error("POST /api/regalos/activate error:", err);
    return NextResponse.json({ error: "No pudimos activar tu regalo." }, { status: 500 });
  }
}
