"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Bell, Check, Copy, Mail, ArrowRight } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";

export type EstadoPago = "success" | "pending" | "rejected" | "cancelled" | "error";

export interface ConfirmacionCurso {
  slug: string;
  title: string;
  durationHours: number;
}

interface PagoConfirmacionProps {
  estado: EstadoPago;
  orderId: string;
  pais: string;
  moneda: string;
  valor: number | null;
  cursos: ConfirmacionCurso[];
  isAuthenticated: boolean;
  userEmail: string;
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

function SelloConfirmacion() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]"
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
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
  moneda,
  valor,
  cursos,
  isAuthenticated,
  userEmail,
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

  const courseLabel = cursos.map((c) => c.title).join(", ");
  const waCustomText = orderId
    ? `Hola, acabo de completar mi inscripción en ProgramBI (orden ${orderId}${courseLabel ? `, ${courseLabel}` : ""}) y quiero coordinar el inicio.`
    : `Hola, acabo de inscribirme en ProgramBI${courseLabel ? ` (${courseLabel})` : ""} y quiero coordinar el inicio.`;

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
      <section className="min-h-[72vh] bg-canvas px-4 py-12 sm:px-6 sm:py-16">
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
    <section className="min-h-[78vh] bg-canvas px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Cabecera editorial */}
        <header className="border-b border-line pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <SelloConfirmacion />
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-[#166534] uppercase">
                  Inscripción confirmada
                </p>
                <p className="mt-0.5 text-sm text-mute">
                  Comprobante de matrícula en ProgramBI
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

          <h1 className="mt-6 max-w-3xl text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.15] font-bold tracking-tight text-ink">
            {firstName
              ? `¡Listo, ${firstName}! Tu cupo está asegurado.`
              : "¡Listo! Tu inscripción está confirmada."}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-mute sm:text-[17px]">
            Recibimos tu pago correctamente. Nos pondremos en contacto contigo lo antes posible
            para coordinar el comienzo de tu curso.
          </p>
        </header>

        {/* Grid asimétrico principal */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-start">
          {/* Columna izquierda: avisos de correo y siguientes pasos */}
          <div className="min-w-0 space-y-6">
            {/* Tarjeta protagonista: estar atento al correo */}
            <div className="rounded-2xl border-2 border-ink/15 bg-paper p-6 shadow-xs sm:p-7">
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
                    <strong className="font-semibold text-ink">
                      {userEmail || "el correo que ingresaste al realizar el pago"}
                    </strong>
                    . Si no ves nuestro mensaje en los próximos minutos, revisa también tu carpeta
                    de spam o promociones.
                  </p>
                </div>
              </div>

              <div className="mt-5 divide-y divide-line rounded-xl border border-line bg-canvas">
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

            {/* Qué ocurre a continuación (riel editorial sobrio) */}
            <div className="rounded-2xl border border-line bg-paper p-6 sm:p-7">
              <h2 className="text-base font-bold tracking-tight text-ink">
                Qué ocurre a continuación
              </h2>
              <ol className="mt-5 space-y-5">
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
                <li className="flex items-start gap-4 border-t border-line pt-5">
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
                <li className="flex items-start gap-4 border-t border-line pt-5">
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
          <aside className="min-w-0 rounded-2xl border border-line-strong bg-paper p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="text-base font-bold tracking-tight text-ink">
                Resumen de tu inscripción
              </h2>
              <span className="inline-flex items-center rounded-md border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                Pagado
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {cursos.length > 0 ? (
                <ul className="divide-y divide-line">
                  {cursos.map((curso) => (
                    <li key={curso.slug} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-ink">{curso.title}</p>
                      <p className="mt-0.5 text-xs text-mute tabular-nums">
                        {curso.durationHours > 1
                          ? `${curso.durationHours} horas en vivo por Zoom`
                          : "Sesión 1 a 1 en vivo por Zoom"}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm font-medium text-ink">
                  Programa en vivo de ProgramBI
                </p>
              )}

              {valor !== null ? (
                <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                  <span className="text-sm text-mute">Total pagado</span>
                  <span className="text-xl font-bold tracking-tight tabular-nums text-ink">
                    {formatMonto(valor, moneda)}
                  </span>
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
