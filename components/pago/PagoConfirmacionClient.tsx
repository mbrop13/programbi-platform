"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Calendar, Check, Clock, Copy, Mail } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";

export type EstadoPago = "success" | "pending" | "rejected" | "cancelled" | "error";

export interface ConfirmacionCurso {
  slug: string;
  title: string;
  levelName: string | null;
  durationHours: number;
  price: number | null;
  startDateIso: string | null;
  startDateLabel: string | null;
  scheduleDays: string | null;
  scheduleTime: string | null;
}

interface PagoConfirmacionProps {
  estado: EstadoPago;
  orderId: string;
  pais: string;
  paisNombre: string;
  moneda: string;
  valor: number | null;
  paymentMethod: string | null;
  bonusTitle?: string;
  cursos: ConfirmacionCurso[];
  isAuthenticated: boolean;
  buyerEmail: string;
  fullName: string;
  firstName: string;
}

const LOCALE_POR_MONEDA: Record<string, string> = {
  CLP: "es-CL",
  COP: "es-CO",
  MXN: "es-MX",
  PEN: "es-PE",
  ARS: "es-AR",
  USD: "en-US",
};

function formatMonto(valor: number, moneda: string): string {
  const code = (moneda || "CLP").toUpperCase();
  const locale = LOCALE_POR_MONEDA[code] || "es-CL";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "USD" || code === "PEN" ? 2 : 0,
    }).format(valor);
  } catch {
    return `${valor.toLocaleString("es-CL")} ${code}`;
  }
}

function buildIcsContent(curso: ConfirmacionCurso, paisNombre: string): string | null {
  if (!curso.startDateIso) return null;
  const dateCompact = curso.startDateIso.replace(/-/g, "");
  const timeMatch = (curso.scheduleTime || "19:30 a 21:30").match(
    /(\d{1,2}):(\d{2}).*?(\d{1,2}):(\d{2})/
  );
  const sh = (timeMatch?.[1] ?? "19").padStart(2, "0");
  const sm = (timeMatch?.[2] ?? "30").padStart(2, "0");
  const eh = (timeMatch?.[3] ?? "21").padStart(2, "0");
  const em = (timeMatch?.[4] ?? "30").padStart(2, "0");

  const summary = `Inicio: ${curso.title} (ProgramBI)`;
  const description = `Primera sesión en vivo por Zoom (${paisNombre}). Revisa tu correo 1 hora antes para el enlace de acceso.`;
  const uid = `programbi-${curso.slug}-${dateCompact}@programbi.com`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ProgramBI//Confirmacion//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dateCompact}T120000Z`,
    `DTSTART:${dateCompact}T${sh}${sm}00`,
    `DTEND:${dateCompact}T${eh}${em}00`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:Tu clase de ${curso.title} comienza en 1 hora`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function SelloConfirmacion() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]"
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5">
        <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.75" opacity="0.28" />
        <path
          d="M8.5 14.5l3.7 3.7 7.3-7.9"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function PagoConfirmacionClient({
  estado,
  orderId,
  pais,
  paisNombre,
  moneda,
  valor,
  paymentMethod,
  bonusTitle,
  cursos,
  isAuthenticated,
  buyerEmail,
  fullName,
  firstName,
}: PagoConfirmacionProps) {
  const [copiado, setCopiado] = useState(false);

  const copiarOrden = async () => {
    if (!orderId || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* Portapapeles bloqueado por el navegador */
    }
  };

  const descargarIcs = (curso: ConfirmacionCurso) => {
    const ics = buildIcsContent(curso, paisNombre);
    if (!ics) return;
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inicio-${curso.slug}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const courseLabel = cursos.map((c) => c.title).join(", ");
  const waCustomText = orderId
    ? `Hola, soy ${fullName || "estudiante"} y acabo de completar mi inscripción en ProgramBI (orden ${orderId}${courseLabel ? `, ${courseLabel}` : ""}). Quiero coordinar el inicio.`
    : `Hola, soy ${fullName || "estudiante"} y acabo de inscribirme en ProgramBI${courseLabel ? ` (${courseLabel})` : ""}. Quiero coordinar el inicio.`;

  if (estado !== "success") {
    const isPending = estado === "pending";
    const isRejectedOrCancelled = estado === "rejected" || estado === "cancelled";

    const badgeText = isPending
      ? "Pago en verificación"
      : estado === "rejected"
        ? "Pago rechazado"
        : estado === "cancelled"
          ? "Pago cancelado"
          : "Confirmación pendiente";

    const badgeClasses = isPending
      ? "border-[#fde68a] bg-[#fefce8] text-[#854d0e]"
      : isRejectedOrCancelled
        ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
        : "border-line-strong bg-wash text-ink";

    const heading = isPending
      ? "Tu pago está en proceso de confirmación"
      : estado === "rejected"
        ? "No pudimos procesar tu pago"
        : estado === "cancelled"
          ? "El pago fue cancelado"
          : "No encontramos el detalle de esta orden";

    const description = isPending
      ? "Apenas la pasarela confirme el cargo, nos pondremos en contacto contigo lo antes posible y te enviaremos por correo la confirmación, las notificaciones sobre el comienzo del curso y los recordatorios 1 hora antes de cada clase."
      : isRejectedOrCancelled
        ? "No se realizó ningún cobro. Puedes volver a intentarlo con otro medio de pago o escribirnos por WhatsApp para ayudarte a completar tu inscripción."
        : "Si acabas de pagar, revisa tu bandeja de correo o escríbenos por WhatsApp para validar tu inscripción de inmediato.";

    return (
      <section className="min-h-[70vh] bg-canvas px-4 pt-5 pb-12 sm:px-6 sm:pt-7 sm:pb-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-line-strong bg-paper p-6 sm:p-10">
          <span
            className={`inline-flex items-center rounded-md border px-3 py-1 font-mono text-xs font-semibold tracking-wider uppercase ${badgeClasses}`}
          >
            {badgeText}
          </span>

          <h1 className="mt-5 text-[clamp(1.5rem,3vw,2.125rem)] font-bold tracking-tight text-ink">
            {heading}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-mute">{description}</p>

          {orderId ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
              <div className="min-w-0">
                <span className="block text-xs font-medium text-faint">Número de orden</span>
                <span className="font-mono text-sm font-semibold break-all text-ink">{orderId}</span>
              </div>
              <button
                type="button"
                onClick={copiarOrden}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-paper px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {copiado ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
              </button>
            </div>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/pago"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {isPending ? "Volver a inscripción" : "Intentar el pago nuevamente"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Suspense
              fallback={
                <span className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-line-strong bg-paper px-6 text-sm font-semibold text-ink">
                  Hablar por WhatsApp
                </span>
              }
            >
              <WhatsAppCta
                page="/pago/confirmacion"
                country={pais}
                intent="curso"
                course={courseLabel || "Inscripción ProgramBI"}
                courseSlug={cursos[0]?.slug || "general"}
                ctaPosition="pago_confirmacion_soporte"
                customText={waCustomText}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-paper px-6 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Hablar por WhatsApp
              </WhatsAppCta>
            </Suspense>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[75vh] bg-canvas px-4 pt-4 pb-12 sm:px-6 sm:pt-6 sm:pb-16">
      <div className="mx-auto max-w-5xl">
        {/* Cabecera compacta */}
        <header className="border-b border-line pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SelloConfirmacion />
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-[#166534] uppercase">
                  Inscripción confirmada
                </p>
                <p className="mt-0.5 text-sm text-mute">
                  {fullName ? `Titular: ${fullName}` : "Comprobante de matrícula en ProgramBI"}
                </p>
              </div>
            </div>

            {orderId ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-line-strong bg-paper px-3.5 py-2">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-faint">Orden</span>
                  <span className="font-mono text-xs font-semibold break-all text-ink">
                    {orderId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copiarOrden}
                  aria-label="Copiar número de orden"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {copiado ? (
                    <Check className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
                </button>
              </div>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl text-[clamp(1.65rem,3.2vw,2.35rem)] leading-[1.15] font-bold tracking-tight text-ink">
            {firstName
              ? `¡Listo, ${firstName}! Tu inscripción está confirmada.`
              : "¡Listo! Tu inscripción está confirmada."}
          </h1>
          <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-mute">
            Recibimos tu pago correctamente. Nos pondremos en contacto contigo lo antes posible
            para coordinar el comienzo de tu curso.
          </p>
        </header>

        {/* Grid asimétrico principal */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start">
          {/* Columna izquierda: avisos de correo, fechas de inicio y siguientes pasos */}
          <div className="min-w-0 space-y-6">
            {/* Tarjeta protagonista: estar atento al correo */}
            <div className="rounded-2xl border-2 border-ink/15 bg-paper p-5 shadow-xs sm:p-6">
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wash text-ink"
                >
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                    Mantente atento a tu correo electrónico
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-mute">
                    Enviaremos todas las notificaciones a{" "}
                    <strong className="font-semibold break-all text-ink">
                      {buyerEmail || "el correo que ingresaste al realizar el pago"}
                    </strong>
                    . Si no ves nuestro mensaje en los próximos minutos, revisa también tu carpeta
                    de spam o promociones.
                  </p>
                </div>
              </div>

              <div className="mt-4 divide-y divide-line rounded-xl border border-line bg-canvas">
                <div className="flex items-start gap-3 p-4">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      Notificaciones sobre el comienzo del curso
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mute">
                      Recibirás por email la confirmación de inicio, horarios en tu zona horaria y
                      las instrucciones previas a la primera sesión.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      Recordatorio 1 hora antes de cada clase
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mute">
                      Antes de que comience cada sesión en vivo te llegará un correo de recordatorio
                      con el acceso directo para conectarte a tiempo.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bloque: Fechas y horarios de tus cursos */}
            {cursos.length > 0 ? (
              <div className="rounded-2xl border border-line-strong bg-paper p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3.5">
                  <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                    Fechas y horarios de tus clases
                  </h2>
                  <span className="text-xs font-medium text-faint">
                    Hora de {paisNombre}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {cursos.map((curso) => (
                    <div
                      key={curso.slug}
                      className="rounded-xl border border-line bg-canvas p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-ink">
                            {curso.title}
                            {curso.levelName ? (
                              <span className="ml-2 inline-flex items-center rounded-md border border-line-strong bg-paper px-2 py-0.5 text-xs font-semibold text-mute">
                                {curso.levelName}
                              </span>
                            ) : null}
                          </h3>
                          <p className="mt-0.5 text-xs text-mute tabular-nums">
                            {curso.durationHours > 1
                              ? `${curso.durationHours} horas en vivo por Zoom`
                              : "Sesión 1 a 1 en vivo por Zoom"}
                          </p>
                        </div>

                        {curso.startDateIso ? (
                          <button
                            type="button"
                            onClick={() => descargarIcs(curso)}
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-paper px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            Agregar 1.ª clase al calendario
                          </button>
                        ) : null}
                      </div>

                      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-3.5 sm:grid-cols-2">
                        <div className="flex items-start gap-2.5">
                          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wider text-faint uppercase">
                              Fecha de inicio
                            </dt>
                            <dd className="mt-0.5 text-sm font-semibold text-ink">
                              {curso.startDateLabel || "Próxima cohorte por confirmar (te avisamos por correo)"}
                            </dd>
                          </div>
                        </div>

                        {curso.scheduleTime ? (
                          <div className="flex items-start gap-2.5">
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                            <div className="min-w-0">
                              <dt className="text-[11px] font-semibold tracking-wider text-faint uppercase">
                                Días y horario
                              </dt>
                              <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                                {curso.scheduleDays ? `${curso.scheduleDays}, ` : ""}
                                {curso.scheduleTime}
                              </dd>
                            </div>
                          </div>
                        ) : null}
                      </dl>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Qué ocurre a continuación (riel editorial sobrio) */}
            <div className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
              <h2 className="text-base font-bold tracking-tight text-ink">
                Qué ocurre a continuación
              </h2>
              <ol className="mt-4 space-y-4">
                <li className="flex items-start gap-4">
                  <span className="mt-0.5 font-mono text-xs font-bold tabular-nums text-faint">
                    01
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      Nuestro equipo se pondrá en contacto contigo
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mute">
                      Te escribiremos lo antes posible por correo o WhatsApp para darte la
                      bienvenida y resolver cualquier duda antes de empezar.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4 border-t border-line pt-4">
                  <span className="mt-0.5 font-mono text-xs font-bold tabular-nums text-faint">
                    02
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      Activación del acceso al campus virtual
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mute">
                      Habilitamos manualmente tu acceso al campus donde quedan las grabaciones de
                      todas las clases y el material de práctica.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4 border-t border-line pt-4">
                  <span className="mt-0.5 font-mono text-xs font-bold tabular-nums text-faint">
                    03
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      Clases en vivo por Zoom con recordatorio previo
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mute">
                      Con el aviso que enviamos a tu correo una hora antes de cada clase podrás
                      entrar directo a la sala con el profesor.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>

          {/* Columna derecha: resumen de compra */}
          <aside className="min-w-0 rounded-2xl border border-line-strong bg-paper p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="text-base font-bold tracking-tight text-ink">
                Resumen de tu inscripción
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                Pagado
              </span>
            </div>

            {bonusTitle && (
              <div className="mb-4 rounded-2xl bg-rose-50 p-4 text-sm text-rose-950">
                <strong>Navidad 2×1 · {bonusTitle} · $0</strong>
                <p>Enviaremos al correo elegido el enlace para activar el regalo.</p>
              </div>
            )}
            {fullName || buyerEmail ? (
              <dl className="mt-4 space-y-2 border-b border-line pb-4 text-sm">
                {fullName ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-mute">Alumno</dt>
                    <dd className="text-right font-semibold text-ink">{fullName}</dd>
                  </div>
                ) : null}
                {buyerEmail ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-mute">Correo</dt>
                    <dd className="text-right font-medium break-all text-ink">{buyerEmail}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            <div className="mt-4 space-y-4">
              {cursos.length > 0 ? (
                <ul className="divide-y divide-line">
                  {cursos.map((curso) => (
                    <li key={curso.slug} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          {curso.title}
                          {curso.levelName ? ` (${curso.levelName})` : ""}
                        </p>
                        <p className="mt-0.5 text-xs text-mute">
                          {curso.startDateLabel ? `Inicio: ${curso.startDateLabel}` : `${curso.durationHours} horas en vivo`}
                        </p>
                      </div>
                      {curso.price !== null ? (
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                          {formatMonto(curso.price, moneda)}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm font-medium text-ink">
                  Programa en vivo de ProgramBI
                </p>
              )}

              {valor !== null ? (
                <div className="space-y-1.5 border-t border-line pt-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm text-mute">Total pagado</span>
                    <span className="text-xl font-bold tracking-tight tabular-nums text-ink">
                      {formatMonto(valor, moneda)}
                    </span>
                  </div>
                  {paymentMethod ? (
                    <p className="text-right text-xs text-faint">
                      Medio de pago: {paymentMethod}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/comunidad/cursos"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Ir a mis cursos
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Suspense
                    fallback={
                      <span className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-line-strong bg-paper px-5 text-sm font-semibold text-ink">
                        Consultar por WhatsApp
                      </span>
                    }
                  >
                    <WhatsAppCta
                      page="/pago/confirmacion"
                      country={pais}
                      intent="curso"
                      course={courseLabel || "Inscripción ProgramBI"}
                      courseSlug={cursos[0]?.slug || "general"}
                      ctaPosition="pago_confirmacion"
                      customText={waCustomText}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-line-strong bg-paper px-5 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      Consultar por WhatsApp
                    </WhatsAppCta>
                  </Suspense>
                </>
              ) : (
                <>
                  <Suspense
                    fallback={
                      <span className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-ink px-5 text-sm font-semibold text-paper">
                        Coordinar inicio por WhatsApp
                      </span>
                    }
                  >
                    <WhatsAppCta
                      page="/pago/confirmacion"
                      country={pais}
                      intent="curso"
                      course={courseLabel || "Inscripción ProgramBI"}
                      courseSlug={cursos[0]?.slug || "general"}
                      ctaPosition="pago_confirmacion"
                      customText={waCustomText}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-ink px-5 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      Coordinar inicio por WhatsApp
                    </WhatsAppCta>
                  </Suspense>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-line-strong bg-paper px-5 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Iniciar sesión en la comunidad
                  </Link>
                </>
              )}
            </div>

            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-faint">
              ¿Necesitas corregir tu correo o pedir factura? Escríbenos por WhatsApp o a{" "}
              <a
                href="mailto:contacto@programbi.cl"
                className="inline-flex min-h-[44px] items-center font-semibold text-ink underline underline-offset-4"
              >
                contacto@programbi.cl
              </a>{" "}
              indicando tu número de orden.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
