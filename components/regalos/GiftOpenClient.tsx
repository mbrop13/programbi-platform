"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Gift,
  Loader2,
  Lock,
  MessageCircle,
} from "lucide-react";
import styles from "./regalos.module.css";
import { GiftBoxIllustration } from "./GiftBoxIllustration";
import { convertSchedule, type CourseSchedule } from "@/lib/data/course-schedules";
import { formatFechaCortaChile } from "@/lib/campanas/regalos-navidad";
import { trackGiftActivated, trackGiftOpened } from "@/lib/analytics/marketing";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";

export interface VerifiedGiftPayload {
  id: string;
  status: string;
  courseSlug: string;
  courseTitle: string;
  levelName: string;
  buyerName: string;
  recipientName: string;
  recipientEmail: string;
  personalMessage: string | null;
  expiresAt: string;
  activatedAt: string | null;
  selectedStartDate: string | null;
  awaitingNextCohort: boolean;
}

interface GiftOpenClientProps {
  token: string;
  initialState: "locked" | "verified" | "expired" | "unavailable";
  initialGift: VerifiedGiftPayload | null;
  initialSchedules: CourseSchedule[];
  authenticatedEmail: string | null;
}

export function GiftOpenClient({
  token,
  initialState,
  initialGift,
  initialSchedules,
  authenticatedEmail,
}: GiftOpenClientProps) {
  const [viewState, setViewState] = useState<"locked" | "verified" | "expired" | "unavailable">(
    initialState
  );
  const [gift, setGift] = useState<VerifiedGiftPayload | null>(initialGift);
  const [schedules, setSchedules] = useState<CourseSchedule[]>(initialSchedules);
  const [emailInput, setEmailInput] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [boxOpened, setBoxOpened] = useState(initialState === "verified");

  const [selectedStartDate, setSelectedStartDate] = useState<string>(
    initialSchedules[0]?.start_date || ""
  );
  const [activateLoading, setActivateLoading] = useState(false);
  const [activateError, setActivateError] = useState<string | null>(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [wrongEmailError, setWrongEmailError] = useState(false);

  useEffect(() => {
    if (viewState === "verified" && gift?.courseSlug) {
      trackGiftOpened({ course_slug: gift.courseSlug });
    }
  }, [viewState, gift?.courseSlug]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    if (!emailInput.trim()) {
      setVerifyError("Ingresa el correo donde recibiste este regalo.");
      return;
    }

    setVerifyLoading(true);
    try {
      const res = await fetch("/api/regalos/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          email: emailInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "expired") {
          setViewState("expired");
          return;
        }
        if (data.code === "unavailable") {
          setViewState("unavailable");
          return;
        }
        setVerifyError(
          data.error ||
            "No pudimos abrir el regalo con ese correo. Revisa que sea el mismo correo al que se envió."
        );
        return;
      }

      setGift(data.gift);
      const nextSchedules: CourseSchedule[] = data.schedules || [];
      setSchedules(nextSchedules);
      setSelectedStartDate(nextSchedules[0]?.start_date || "");
      setBoxOpened(true);
      setViewState("verified");
    } catch {
      setVerifyError("Ocurrió un error de conexión. Inténtalo de nuevo.");
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleActivate = async () => {
    if (!gift) return;
    setActivateError(null);
    setAlreadyEnrolled(false);
    setWrongEmailError(false);
    setActivateLoading(true);

    try {
      const res = await fetch("/api/regalos/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          selectedStartDate: selectedStartDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "already_enrolled") {
          setAlreadyEnrolled(true);
          return;
        }
        if (data.code === "wrong_email") {
          setWrongEmailError(true);
          return;
        }
        setActivateError(data.error || "No pudimos activar tu curso.");
        return;
      }

      trackGiftActivated({ course_slug: gift.courseSlug });
      setGift({
        ...gift,
        status: "activado",
        activatedAt: new Date().toISOString(),
        selectedStartDate: data.selectedStartDate || null,
        awaitingNextCohort: Boolean(data.awaitingNextCohort),
      });
    } catch {
      setActivateError("Ocurrió un error de conexión al activar tu curso.");
    } finally {
      setActivateLoading(false);
    }
  };

  if (viewState === "unavailable") {
    return (
      <div className={`${styles.giftScope} bg-canvas px-4 py-16 sm:px-6 lg:px-8`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-8 text-center">
          <h1 className="text-2xl font-bold text-ink">Regalo no disponible</h1>
          <p className="mt-3 text-sm leading-relaxed text-mute">
            Este enlace no corresponde a un regalo activo o fue anulado. Si crees que es un error, escríbenos por WhatsApp.
          </p>
          <div className="mt-6 flex justify-center">
            <WhatsAppCta
              page="/regalo"
              intent="general"
              country="cl"
              ctaPosition="otros"
              customText="Hola, tengo una consulta sobre un enlace de regalo de ProgramBI."
              className={`${styles.secondaryGiftBtn} inline-flex items-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
            >
              <MessageCircle size={16} aria-hidden />
              Consultar por WhatsApp
            </WhatsAppCta>
          </div>
        </div>
      </div>
    );
  }

  if (viewState === "expired") {
    return (
      <div className={`${styles.giftScope} bg-canvas px-4 py-16 sm:px-6 lg:px-8`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-8 text-center">
          <h1 className="text-2xl font-bold text-ink">Este regalo venció</h1>
          <p className="mt-3 text-sm leading-relaxed text-mute">
            Los regalos de ProgramBI tienen una vigencia de 12 meses para activarse y ese plazo ya se cumplió. Si quieres consultar alternativas, escríbenos por WhatsApp.
          </p>
          <div className="mt-6 flex justify-center">
            <WhatsAppCta
              page="/regalo"
              intent="general"
              country="cl"
              ctaPosition="otros"
              customText="Hola, mi regalo de ProgramBI cumplió 12 meses y quiero consultar alternativas."
              className={`${styles.secondaryGiftBtn} inline-flex items-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
            >
              <MessageCircle size={16} aria-hidden />
              Consultar por WhatsApp
            </WhatsAppCta>
          </div>
        </div>
      </div>
    );
  }

  // Estado inicial cerrado: no se muestra curso, nombres ni mensaje
  if (viewState === "locked" || !gift) {
    return (
      <div className={`${styles.giftScope} ${styles.heroSurface} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}>
        <div className="mx-auto max-w-lg">
          <div className={`${styles.letterCard} rounded-3xl p-6 text-center sm:p-10`}>
            <GiftBoxIllustration opened={false} />
            <span className={`${styles.festiveBadge} mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold`}>
              <Gift size={13} aria-hidden />
              Regalo ProgramBI
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Tienes un regalo
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-mute">
              Para abrir tu sorpresa, ingresa el correo electrónico donde recibiste este regalo.
            </p>

            <form onSubmit={handleVerify} className="mt-6 space-y-4 text-left" noValidate>
              <div>
                <label htmlFor="gift-verify-email" className="block text-sm font-semibold text-ink">
                  Ingresa el correo donde recibiste este regalo
                </label>
                <input
                  id="gift-verify-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="tu@correo.com"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                />
              </div>

              {verifyError ? (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {verifyError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={verifyLoading}
                className={`${styles.primaryGiftBtn} inline-flex w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60`}
              >
                {verifyLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden />
                    Verificando...
                  </>
                ) : (
                  <>
                    Abrir mi regalo
                    <ArrowRight size={16} aria-hidden />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Estado abierto / verificado
  const isActivated = gift.status === "activado";
  const sessionMatchesRecipient =
    authenticatedEmail &&
    authenticatedEmail.trim().toLowerCase() === gift.recipientEmail.trim().toLowerCase();
  const nextPath = `/regalo/${encodeURIComponent(token)}`;
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}&email=${encodeURIComponent(gift.recipientEmail)}`;
  const registerHref = `/registro?next=${encodeURIComponent(nextPath)}&email=${encodeURIComponent(gift.recipientEmail)}`;

  return (
    <div className={`${styles.giftScope} ${styles.heroSurface} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className={`${styles.letterCard} rounded-3xl p-6 sm:p-10`}>
          <GiftBoxIllustration opened={boxOpened} className="max-w-[210px]" />

          <div className="mt-4 text-center">
            <span className={`${styles.festiveBadge} inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold`}>
              <Gift size={13} aria-hidden />
              Regalo abierto
            </span>
            <p className="mt-4 text-sm font-medium text-mute">
              <strong className="text-ink">{gift.buyerName}</strong> te regaló el curso
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              {gift.courseTitle}
            </h1>
            {gift.levelName && gift.levelName !== "Básico" ? (
              <p className="mt-1 text-sm font-semibold text-[#134E3A]">Nivel {gift.levelName}</p>
            ) : null}
          </div>

          {gift.personalMessage ? (
            <blockquote className="mt-6 rounded-2xl border border-[#E5D4B3] bg-[#FBF8F1] p-5 text-center text-sm italic leading-relaxed text-ink">
              &ldquo;{gift.personalMessage}&rdquo;
              <footer className="mt-2 text-xs font-semibold not-italic text-[#9A7432]">
                Con cariño, {gift.buyerName}
              </footer>
            </blockquote>
          ) : null}

          <div className="mt-5 rounded-2xl border border-line bg-canvas px-4 py-3 text-center text-xs text-mute">
            El regalo es exclusivamente el curso comprado; no se puede cambiar por otro curso. Vigencia hasta el{" "}
            <strong className="text-ink">{formatFechaCortaChile(gift.expiresAt)}</strong>.
          </div>

          {/* Activación */}
          <div className="mt-7 border-t border-line pt-7">
            {isActivated ? (
              <div className="rounded-2xl border border-[#BBD8C9] bg-[#EEF5F2] p-6 text-center">
                <CheckCircle2 size={32} className="mx-auto text-[#134E3A]" aria-hidden />
                <h2 className="mt-3 text-xl font-bold text-ink">¡Tu curso ya está activado!</h2>
                <p className="mt-2 text-sm text-mute">
                  {gift.selectedStartDate
                    ? `Quedaste inscrito para la fecha de inicio ${gift.selectedStartDate}.`
                    : "Quedaste inscrito en el curso y te avisaremos apenas se publique la próxima fecha."}
                </p>
                <Link
                  href="/comunidad/inicio"
                  className={`${styles.primaryGiftBtn} mt-5 inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
                >
                  Ir a mi campus
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            ) : alreadyEnrolled ? (
              <div className="rounded-2xl border border-[#E5D4B3] bg-[#FBF8F1] p-6 text-center">
                <h2 className="text-lg font-bold text-ink">Ya tienes este curso</h2>
                <p className="mt-2 text-sm text-mute">
                  Tu cuenta ya tiene acceso activo a <strong>{gift.courseTitle}</strong>. Como el regalo corresponde exclusivamente al curso comprado, escríbenos por WhatsApp para que nuestro equipo revise tu caso.
                </p>
                <div className="mt-4 flex justify-center">
                  <WhatsAppCta
                    page={nextPath}
                    intent="curso"
                    course={gift.courseTitle}
                    country="cl"
                    ctaPosition="otros"
                    customText={`Hola, recibí un regalo del curso ${gift.courseTitle} pero ya lo tengo activo en mi cuenta.`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white no-underline"
                  >
                    <MessageCircle size={16} aria-hidden />
                    Hablar por WhatsApp
                  </WhatsAppCta>
                </div>
              </div>
            ) : !authenticatedEmail ? (
              <div className="space-y-4 text-center">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <Lock size={16} className="text-[#134E3A]" aria-hidden />
                  Activa tu curso con tu cuenta
                </div>
                <p className="text-sm text-mute">
                  Para activar tu inscripción debes iniciar sesión o crear tu cuenta usando el correo{" "}
                  <strong className="text-ink">{gift.recipientEmail}</strong>.
                </p>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href={registerHref}
                    className={`${styles.primaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
                  >
                    Crear cuenta con este correo
                    <ArrowRight size={16} aria-hidden />
                  </Link>
                  <Link
                    href={loginHref}
                    className={`${styles.secondaryGiftBtn} inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
                  >
                    Ya tengo cuenta, iniciar sesión
                  </Link>
                </div>
              </div>
            ) : !sessionMatchesRecipient || wrongEmailError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <h2 className="text-base font-bold text-red-900">Este regalo es para otro correo</h2>
                <p className="mt-2 text-sm text-red-800">
                  Iniciaste sesión como <strong>{authenticatedEmail}</strong>, pero este regalo fue enviado a{" "}
                  <strong>{gift.recipientEmail}</strong>. Inicia sesión con esa cuenta para activarlo.
                </p>
                <Link
                  href={loginHref}
                  className={`${styles.secondaryGiftBtn} mt-4 inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
                >
                  Iniciar sesión con otra cuenta
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                    <Calendar size={18} className="text-[#134E3A]" aria-hidden />
                    Elige tu fecha de inicio
                  </h2>
                  {schedules.length > 0 ? (
                    <div className="mt-3 space-y-2.5">
                      {schedules.map((sch) => {
                        const conv = convertSchedule(
                          sch.start_date,
                          sch.schedule_time,
                          sch.schedule_days,
                          "America/Santiago"
                        );
                        return (
                          <label
                            key={sch.id || sch.start_date}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                              selectedStartDate === sch.start_date
                                ? "border-[#134E3A] bg-[#EEF5F2]/60"
                                : "border-line bg-canvas"
                            }`}
                          >
                            <input
                              type="radio"
                              name="cohort"
                              value={sch.start_date}
                              checked={selectedStartDate === sch.start_date}
                              onChange={() => setSelectedStartDate(sch.start_date)}
                              className="mt-1 h-4 w-4 accent-[#134E3A]"
                            />
                            <span className="text-sm">
                              <span className="block font-semibold text-ink">{conv.dateFormatted}</span>
                              <span className="text-xs text-mute">
                                {conv.days} · {conv.time} (hora de Chile)
                                {sch.level_name ? ` · ${sch.level_name}` : ""}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-xl border border-line bg-canvas p-4 text-sm text-mute">
                      No hay fechas próximas publicadas en este momento. Al activar tu regalo quedarás inscrito y te avisaremos apenas se abra la próxima cohorte.
                    </p>
                  )}
                </div>

                {activateError ? (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {activateError}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={activateLoading}
                  className={`${styles.primaryGiftBtn} inline-flex w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60`}
                >
                  {activateLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden />
                      Activando tu curso...
                    </>
                  ) : (
                    <>
                      Activar mi curso
                      <ArrowRight size={16} aria-hidden />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
