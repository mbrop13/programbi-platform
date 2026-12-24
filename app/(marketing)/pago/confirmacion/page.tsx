import type { Metadata } from "next";
import { codigoNavidad2x1 } from "@/lib/campanas/navidad-2x1";
import { headers } from "next/headers";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { courses } from "@/lib/data/courses";
import {
  analisisDeDatosSlugs,
  convertSchedule,
  getNearestSchedule,
  type CourseSchedule,
} from "@/lib/data/course-schedules";
import { getPais, ISO_CHILE, normalizarPais } from "@/config/paises";
import { horarioLocal, zonaDe } from "@/lib/paises/horarios";
import { verifyOrderConfirmationToken } from "@/lib/pago/confirmacion-token";
import { tituloSeo } from "@/lib/seo";
import PagoConfirmacionClient, {
  type ConfirmacionCurso,
  type EstadoPago,
} from "@/components/pago/PagoConfirmacionClient";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Confirmación de inscripción") },
  description: "Estado de tu pago e instrucciones de inicio para tu curso en ProgramBI.",
  alternates: { canonical: "/pago/confirmacion" },
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{
  payment?: string | string[];
  order?: string | string[];
  sig?: string | string[];
  payment_id?: string | string[];
  pais?: string | string[];
  moneda?: string | string[];
  valor?: string | string[];
  cursos?: string | string[];
  nombre?: string | string[];
  email?: string | string[];
}>;

interface StoredPaymentItem {
  slug?: string;
  title?: string;
  levelName?: string;
  pricePerUnit?: number;
  quantity?: number;
  selectedStartDate?: string | null;
}

interface StoredPaymentMeta {
  bonusTitle?: string;
  items: StoredPaymentItem[];
  pais?: string;
  currency?: string;
  method?: string;
  guest?: { name?: string; email?: string };
}

function firstParam(value: string | string[] | undefined): string {
  return typeof value === "string"
    ? value.trim()
    : Array.isArray(value)
      ? (value[0] ?? "").trim()
      : "";
}

function normalizeEstado(raw: string): EstadoPago {
  const v = raw.toLowerCase();
  if (v === "success" || v === "pending" || v === "rejected" || v === "cancelled") {
    return v;
  }
  return "error";
}

function parsePaymentMeta(raw: unknown): StoredPaymentMeta {
  try {
    const data = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      return {
        items: Array.isArray(obj.items) ? (obj.items as StoredPaymentItem[]) : [],
        bonusTitle: obj.campaign === codigoNavidad2x1 && typeof obj.bonusTitle === "string" ? obj.bonusTitle : undefined,
        pais: typeof obj.pais === "string" ? obj.pais : undefined,
        currency: typeof obj.currency === "string" ? obj.currency : undefined,
        method: typeof obj.method === "string" ? obj.method : undefined,
        guest:
          obj.guest && typeof obj.guest === "object"
            ? (obj.guest as { name?: string; email?: string })
            : undefined,
      };
    }
  } catch {
    /* Registro antiguo sin JSON */
  }
  return {
    items: [],
    method: typeof raw === "string" && raw.trim() && !raw.trim().startsWith("{") ? raw.trim() : undefined,
  };
}

function capitalize(str: string): string {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function resolveScheduleForCourse(
  slug: string,
  levelName: string | undefined,
  selectedStartDate: string | null | undefined,
  schedules: CourseSchedule[],
  pais: string
): Pick<ConfirmacionCurso, "startDateIso" | "startDateLabel" | "scheduleDays" | "scheduleTime"> {
  const timeZone = zonaDe(pais);
  const slugs = slug === "analisis-de-datos" ? analisisDeDatosSlugs : [slug];
  const matched = schedules
    .filter((s) => slugs.includes(s.course_slug))
    .map((s) => ({ ...s, is_active: s.is_active !== false }));

  let chosen: CourseSchedule | null = null;
  if (selectedStartDate) {
    const key = selectedStartDate.slice(0, 10);
    chosen =
      matched.find(
        (s) =>
          s.start_date.slice(0, 10) === key &&
          (!levelName || s.level_name.toLowerCase() === levelName.toLowerCase())
      ) ??
      matched.find((s) => s.start_date.slice(0, 10) === key) ??
      null;
  }

  if (!chosen && levelName) {
    chosen = getNearestSchedule(
      matched.filter((s) => s.level_name.toLowerCase() === levelName.toLowerCase())
    );
  }
  if (!chosen) {
    chosen =
      getNearestSchedule(matched.filter((s) => s.level_name === "Básico")) ??
      (slug === "analisis-de-datos" ? null : getNearestSchedule(matched));
  }

  if (chosen) {
    const conv = convertSchedule(chosen.start_date, chosen.schedule_time, chosen.schedule_days, timeZone);
    return {
      startDateIso: conv.date.slice(0, 10),
      startDateLabel: capitalize(conv.dateFormatted),
      scheduleDays: conv.days,
      scheduleTime: conv.time,
    };
  }

  if (selectedStartDate) {
    const key = selectedStartDate.slice(0, 10);
    const conv = convertSchedule(key, "19:30 a 21:30", "Lunes y miércoles", timeZone);
    return {
      startDateIso: key,
      startDateLabel: capitalize(conv.dateFormatted),
      scheduleDays: null,
      scheduleTime: conv.time,
    };
  }

  const localHours = horarioLocal(pais);
  return {
    startDateIso: null,
    startDateLabel: null,
    scheduleDays: null,
    scheduleTime: `${localHours.inicio} a ${localHours.fin}`,
  };
}

function buildCoursesList(
  rawCursos: string,
  storedItems: StoredPaymentItem[],
  schedules: CourseSchedule[],
  pais: string
): ConfirmacionCurso[] {
  const result: ConfirmacionCurso[] = [];

  if (storedItems.length > 0) {
    for (const item of storedItems) {
      const slug = (item.slug || "").trim().toLowerCase();
      if (!slug) continue;
      const master = courses.find((c) => c.slug === slug);
      const isAsesoria = slug === "asesoria";
      const title = item.title || master?.title || (isAsesoria ? "Mentoría y Asesoría 1 a 1" : slug);
      const durationHours = master?.durationHours ?? (isAsesoria ? 1 : 20);
      const showLevel = !isAsesoria && (master?.levels?.length ?? 0) > 1 && Boolean(item.levelName);
      const sched = isAsesoria
        ? { startDateIso: null, startDateLabel: null, scheduleDays: null, scheduleTime: null }
        : resolveScheduleForCourse(slug, item.levelName, item.selectedStartDate, schedules, pais);
      const price =
        typeof item.pricePerUnit === "number" && item.pricePerUnit > 0
          ? item.pricePerUnit * (item.quantity || 1)
          : null;

      result.push({
        slug,
        title,
        levelName: showLevel ? item.levelName ?? null : null,
        durationHours,
        price,
        ...sched,
      });
    }
    if (result.length > 0) return result;
  }

  if (!rawCursos) return [];
  const seen = new Set<string>();
  for (const rawSlug of rawCursos.split(",")) {
    const slug = rawSlug.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);

    if (slug === "asesoria") {
      result.push({
        slug: "asesoria",
        title: "Mentoría y Asesoría 1 a 1",
        levelName: null,
        durationHours: 1,
        price: null,
        startDateIso: null,
        startDateLabel: null,
        scheduleDays: null,
        scheduleTime: null,
      });
      continue;
    }

    const found = courses.find((c) => c.slug === slug);
    if (found) {
      const sched = resolveScheduleForCourse(slug, undefined, null, schedules, pais);
      result.push({
        slug: found.slug,
        title: found.title,
        levelName: null,
        durationHours: found.durationHours,
        price: null,
        ...sched,
      });
    }
  }
  return result;
}

export default async function PagoConfirmacionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const query = await searchParams;
  const estado = normalizeEstado(firstParam(query.payment));
  const orderId = firstParam(query.order);
  const sig = firstParam(query.sig);

  let pais = normalizarPais(firstParam(query.pais) || ISO_CHILE);
  let moneda = firstParam(query.moneda) || "CLP";
  const rawValor = Number(firstParam(query.valor));
  let valor: number | null = Number.isFinite(rawValor) && rawValor > 0 ? rawValor : null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  let buyerEmail = user?.email ?? "";
  let storedItems: StoredPaymentItem[] = [];
  let paymentMethodLabel: string | null = null;
  let bonusTitle: string | undefined;

  const hasValidSig = Boolean(orderId && sig && verifyOrderConfirmationToken(orderId, sig));

  // Consultar el pago real si viene firma HMAC válida o si pertenece al usuario autenticado
  if (orderId && (hasValidSig || user)) {
    try {
      const adminDb = createAdminClient();
      const { data: payment } = await adminDb
        .from("payments")
        .select("user_id, course_id, amount, currency, payment_method, status")
        .eq("flow_order", orderId)
        .maybeSingle();

      if (payment && (hasValidSig || (user && payment.user_id === user.id))) {
        const meta = parsePaymentMeta(payment.payment_method);
        storedItems = meta.items;
        if (payment.status === "paid") bonusTitle = meta.bonusTitle;
        if (meta.pais) pais = normalizarPais(meta.pais);
        if (meta.currency || payment.currency) moneda = meta.currency || payment.currency || moneda;
        if (typeof payment.amount === "number" && payment.amount > 0) valor = payment.amount;
        if (meta.method) paymentMethodLabel = meta.method;

        if (storedItems.length === 0 && payment.course_id) {
          const { data: legacyCourse } = await adminDb
            .from("courses")
            .select("slug, title")
            .eq("id", payment.course_id)
            .maybeSingle();
          if (legacyCourse?.slug) {
            storedItems = [{ slug: legacyCourse.slug, title: legacyCourse.title }];
          }
        }

        if (meta.guest && user?.id !== payment.user_id) {
          // Compra sin sesión: se muestra lo escrito en el checkout, no el perfil
          // de la cuenta que tenga ese correo.
          if (meta.guest.name) fullName = String(meta.guest.name).trim();
          if (meta.guest.email) buyerEmail = String(meta.guest.email).trim();
        } else if (payment.user_id) {
          const { data: profile } = await adminDb
            .from("profiles")
            .select("full_name, email")
            .eq("id", payment.user_id)
            .maybeSingle();
          if (profile?.full_name) fullName = profile.full_name.trim();
          if (profile?.email) buyerEmail = profile.email.trim();
        }
      }
    } catch (err) {
      console.warn("Confirmación: no se pudo leer el detalle del pago:", err);
    }
  }

  // Solo en localhost / 127.0.0.1 permitir nombre/email de prueba para previsualización local
  const reqHeaders = await headers();
  const host = (reqHeaders.get("host") || "").toLowerCase();
  const isLocalPreview = host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
  if (isLocalPreview) {
    const previewName = firstParam(query.nombre);
    const previewEmail = firstParam(query.email);
    if (!fullName && previewName) fullName = previewName;
    if (!buyerEmail && previewEmail) buyerEmail = previewEmail;
  }

  let activeSchedules: CourseSchedule[] = [];
  try {
    const adminDb = createAdminClient();
    const { data } = await adminDb
      .from("course_schedules")
      .select("id, course_slug, level_name, start_date, schedule_days, schedule_time, duration_hours, is_active")
      .eq("is_active", true)
      .neq("course_slug", "comunidad")
      .order("start_date", { ascending: true });
    if (data) activeSchedules = data as CourseSchedule[];
  } catch (err) {
    console.warn("Confirmación: no se pudieron cargar las cohortes:", err);
  }

  const cursos = buildCoursesList(firstParam(query.cursos), storedItems, activeSchedules, pais);
  const firstName = fullName ? fullName.split(/\s+/)[0] : "";
  const paisNombre = pais === ISO_CHILE ? "Chile" : getPais(pais).nombre;

  return (
    <PagoConfirmacionClient
      estado={estado}
      orderId={orderId}
      pais={pais}
      paisNombre={paisNombre}
      moneda={moneda}
      valor={valor}
      paymentMethod={paymentMethodLabel}
      bonusTitle={bonusTitle}
      cursos={cursos}
      isAuthenticated={Boolean(user)}
      buyerEmail={buyerEmail}
      fullName={fullName}
      firstName={firstName}
    />
  );
}
