import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  GIFT_VERIFIED_COOKIE_NAME,
  hashGiftToken,
  verifyGiftVerifiedCookie,
} from "@/lib/regalos/tokens";
import { getAllActiveSchedules, type CourseSchedule } from "@/lib/data/course-schedules";
import { tituloSeo } from "@/lib/seo";
import { GiftOpenClient, type VerifiedGiftPayload } from "@/components/regalos/GiftOpenClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Tienes un regalo") },
  description: "Abre tu curso de regalo en ProgramBI verificando tu correo electrónico.",
  robots: { index: false, follow: false },
};

function checkGiftExpired(status: string, expiresAt: string | null): boolean {
  if (status === "expirado") return true;
  if (status === "activado" || !expiresAt) return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

export default async function RegaloAbrirPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cleanToken = decodeURIComponent(token || "").trim();

  if (!cleanToken || cleanToken.length < 16) {
    return (
      <GiftOpenClient
        token={cleanToken}
        initialState="unavailable"
        initialGift={null}
        initialSchedules={[]}
        authenticatedEmail={null}
      />
    );
  }

  const tokenHash = hashGiftToken(cleanToken);
  const adminDb = createAdminClient();
  const { data: gift } = await adminDb
    .from("course_gifts")
    .select("*")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!gift || gift.status === "pendiente_pago" || gift.status === "anulado") {
    return (
      <GiftOpenClient
        token={cleanToken}
        initialState="unavailable"
        initialGift={null}
        initialSchedules={[]}
        authenticatedEmail={null}
      />
    );
  }

  const isExpired = checkGiftExpired(gift.status, gift.expires_at);

  if (isExpired) {
    return (
      <GiftOpenClient
        token={cleanToken}
        initialState="expired"
        initialGift={null}
        initialSchedules={[]}
        authenticatedEmail={null}
      />
    );
  }

  const cookieStore = await cookies();
  const verifiedCookie = cookieStore.get(GIFT_VERIFIED_COOKIE_NAME)?.value;
  const isVerified = verifyGiftVerifiedCookie(verifiedCookie, tokenHash);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const authenticatedEmail = user?.email ?? null;

  if (!isVerified) {
    // Nunca enviar datos del regalo al cliente antes de verificar el correo
    return (
      <GiftOpenClient
        token={cleanToken}
        initialState="locked"
        initialGift={null}
        initialSchedules={[]}
        authenticatedEmail={authenticatedEmail}
      />
    );
  }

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

  const initialSchedules = getAllActiveSchedules((scheduleRows || []) as CourseSchedule[]);

  const initialGift: VerifiedGiftPayload = {
    id: gift.id,
    status: gift.status,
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
    awaitingNextCohort: Boolean(gift.awaiting_next_cohort),
  };

  return (
    <GiftOpenClient
      token={cleanToken}
      initialState="verified"
      initialGift={initialGift}
      initialSchedules={initialSchedules}
      authenticatedEmail={authenticatedEmail}
    />
  );
}
