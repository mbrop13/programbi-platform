"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Gift, Lock, Loader2, ShieldCheck } from "lucide-react";
import styles from "./regalos.module.css";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { getAntiBotFields, honeypotStyle } from "@/lib/antibot";
import { getPais, muestraPrecioDirecto, normalizarPais, TIPO_CAMBIO_USD } from "@/config/paises";
import { textoCuotas } from "@/config/cuotas";
import { formatMoneda, precioCurso } from "@/lib/paises/precios";
import { resolverPrecioClp } from "@/lib/pago/precio-clp";
import type { CheckoutPriceOverride, CheckoutPromotion } from "@/lib/pago/catalogo";
import { calcularPrecioRegalo } from "@/lib/regalos/pricing";
import { availableDeliveryOptions, type GiftDeliveryMode } from "@/lib/regalos/validation";
import { CAMPANA_REGALOS_CONFIG } from "@/lib/campanas/regalos-navidad";
import { trackGiftLead, trackLeadSubmit } from "@/lib/analytics/marketing";

export interface GiftCheckoutCourse {
  slug: string;
  title: string;
  durationHours: number;
  levels: Array<{ name: string; price: number }>;
}

interface GiftCheckoutClientProps {
  courses: GiftCheckoutCourse[];
  promotions: CheckoutPromotion[];
  priceOverrides: CheckoutPriceOverride[];
  initialCourseSlug?: string;
  initialLevelName?: string;
  pais: string;
  isAuthenticated: boolean;
  userEmail: string;
  userName: string;
  campaignActive: boolean;
}

export function GiftCheckoutClient({
  courses,
  promotions,
  priceOverrides,
  initialCourseSlug,
  initialLevelName,
  pais: rawPais,
  isAuthenticated,
  userEmail,
  userName,
  campaignActive,
}: GiftCheckoutClientProps) {
  const pais = normalizarPais(rawPais);
  const { unlocked: priceUnlocked, unlock, savedLead } = usePriceUnlock();
  const canSeePrice = isAuthenticated || priceUnlocked || muestraPrecioDirecto(pais);

  const defaultCourse = useMemo(() => {
    const found = courses.find((c) => c.slug === initialCourseSlug);
    return found || courses[0];
  }, [courses, initialCourseSlug]);

  const [courseSlug, setCourseSlug] = useState(defaultCourse.slug);
  const selectedCourse = useMemo(
    () => courses.find((c) => c.slug === courseSlug) || courses[0],
    [courses, courseSlug]
  );

  const defaultLevel = useMemo(() => {
    if (initialLevelName) {
      const match = selectedCourse.levels.find((l) =>
        l.name.toLowerCase().includes(initialLevelName.toLowerCase())
      );
      if (match) return match.name;
    }
    return selectedCourse.levels[0]?.name || "Básico";
  }, [initialLevelName, selectedCourse]);

  const [levelName, setLevelName] = useState(defaultLevel);

  // Datos de quien regala
  const [buyerName, setBuyerName] = useState(userName || savedLead?.name || "");
  const [buyerEmail, setBuyerEmail] = useState(userEmail || savedLead?.email || "");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState(savedLead?.whatsapp || "");

  // Datos de quien recibe
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientEmailConfirm, setRecipientEmailConfirm] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");

  // Entrega
  const deliveryOptions = useMemo(() => availableDeliveryOptions(), []);
  const [deliveryMode, setDeliveryMode] = useState<GiftDeliveryMode>("now");
  const [customDeliveryLocal, setCustomDeliveryLocal] = useState("");

  // Gate & Submit
  const [gateLoading, setGateLoading] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const formLoadedAt = useRef<number>(Date.now());

  const handleCourseChange = (nextSlug: string) => {
    setCourseSlug(nextSlug);
    const nextCourse = courses.find((c) => c.slug === nextSlug);
    if (nextCourse) {
      setLevelName(nextCourse.levels[0]?.name || "Básico");
    }
  };

  // Cálculo de vista previa del precio (el servidor vuelve a calcular y manda)
  const priceSummary = useMemo(() => {
    const level =
      selectedCourse.levels.find((l) => l.name === levelName) || selectedCourse.levels[0];
    const baseClp = level?.price || 0;
    const clpRes = resolverPrecioClp(
      selectedCourse.slug,
      baseClp,
      level?.name || "Básico",
      priceOverrides,
      promotions
    );
    const giftClp = calcularPrecioRegalo({
      basePrice: clpRes.originalPrice || baseClp,
      promoPrice: clpRes.finalPrice,
      campanaActiva: campaignActive,
      descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
      permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
      decimales: 0,
    });

    const localBase = precioCurso(pais, selectedCourse.slug, []);
    const localPromo = precioCurso(
      pais,
      selectedCourse.slug,
      pais === "cl" ? promotions : []
    );
    if (localBase != null && localPromo != null && pais !== "cl") {
      const dec = getPais(pais).decimales;
      const localGift = calcularPrecioRegalo({
        basePrice: localBase,
        promoPrice: localPromo,
        campanaActiva: campaignActive,
        descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
        permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
        decimales: dec,
      });
      return {
        displayAmount: localGift.finalPrice,
        baseAmount: localBase,
        displayPais: pais,
        usedGiftDiscount: localGift.usedGiftDiscount,
        isUsdConverted: getPais(pais).pago === "usd-chile",
        clpConverted: Math.round(localGift.finalPrice * TIPO_CAMBIO_USD),
      };
    }

    return {
      displayAmount: giftClp.finalPrice,
      baseAmount: clpRes.originalPrice || baseClp,
      displayPais: "cl",
      usedGiftDiscount: giftClp.usedGiftDiscount,
      isUsdConverted: false,
      clpConverted: giftClp.finalPrice,
    };
  }, [selectedCourse, levelName, priceOverrides, promotions, campaignActive, pais]);

  const isSelfGift =
    buyerEmail.trim().length > 0 &&
    recipientEmail.trim().length > 0 &&
    buyerEmail.trim().toLowerCase() === recipientEmail.trim().toLowerCase();

  const handleGateUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    if (buyerName.trim().length < 2) {
      setGateError("Ingresa tu nombre completo para ver el valor.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setGateError("Ingresa un correo electrónico válido.");
      return;
    }

    setGateLoading(true);
    try {
      const res = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: buyerName.trim(),
          email: buyerEmail.trim(),
          whatsapp: buyerWhatsapp.trim() || undefined,
          sourceCourse: selectedCourse.slug,
          selectedCourses: [selectedCourse.slug],
          leadType: "regalo",
          pais,
          landing_path: "/regalo/comprar",
          ...getAntiBotFields(formLoadedAt.current, honeypot),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGateError(data.error || "No pudimos validar tus datos.");
        return;
      }
      unlock({
        name: buyerName.trim(),
        email: buyerEmail.trim(),
        whatsapp: buyerWhatsapp.trim(),
      });
      trackLeadSubmit("regalo", "gift_checkout_gate", selectedCourse.slug, {
        form_name: "gift_checkout_gate",
        country: pais,
      });
      trackGiftLead({ course_slug: selectedCourse.slug });
    } catch {
      setGateError("Ocurrió un error de conexión. Inténtalo nuevamente.");
    } finally {
      setGateLoading(false);
    }
  };

  const handleGiftCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (buyerName.trim().length < 2) {
      setSubmitError("Ingresa tu nombre.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setSubmitError("Ingresa un correo válido para tu comprobante.");
      return;
    }
    if (recipientName.trim().length < 2) {
      setSubmitError("Ingresa el nombre de quien recibe el regalo.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())) {
      setSubmitError("Ingresa un correo válido para el destinatario.");
      return;
    }
    if (
      recipientEmail.trim().toLowerCase() !==
      recipientEmailConfirm.trim().toLowerCase()
    ) {
      setSubmitError("Los correos del destinatario no coinciden.");
      return;
    }
    if (deliveryMode === "custom" && !customDeliveryLocal) {
      setSubmitError("Selecciona la fecha y hora de entrega.");
      return;
    }

    setSubmitLoading(true);
    try {
      const res = await fetch("/api/mp/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gift: {
            courseSlug: selectedCourse.slug,
            levelName,
            pais,
            buyerName: buyerName.trim(),
            buyerEmail: buyerEmail.trim(),
            buyerWhatsapp: buyerWhatsapp.trim() || undefined,
            recipientName: recipientName.trim(),
            recipientEmail: recipientEmail.trim(),
            recipientEmailConfirm: recipientEmailConfirm.trim(),
            personalMessage: personalMessage.trim() || undefined,
            deliveryMode,
            customDeliveryLocal:
              deliveryMode === "custom" ? customDeliveryLocal : undefined,
            ...getAntiBotFields(formLoadedAt.current, honeypot),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setSubmitError(data.error || "No pudimos iniciar el pago. Inténtalo de nuevo.");
        setSubmitLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setSubmitError("Error de conexión al preparar el pago.");
      setSubmitLoading(false);
    }
  };

  const cuotasText = textoCuotas(pais);

  return (
    <div className={`${styles.giftScope} bg-canvas px-4 py-10 sm:px-6 lg:px-8 lg:py-14`}>
      <div className="mx-auto max-w-[1120px]">
        <Link
          href="/regalo"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-mute no-underline hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden />
          Volver a Regalos
        </Link>

        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Columna izquierda: formulario */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                <Gift size={15} aria-hidden />
                Comprar curso como regalo
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Configura tu regalo
              </h1>
              <p className="mt-1.5 text-sm text-mute">
                El regalo corresponde exclusivamente al curso seleccionado. Quien lo recibe podrá elegir su fecha de inicio durante 12 meses.
              </p>

              {/* Paso 1 siempre visible: curso y nivel */}
              <div className="mt-6 space-y-4 border-t border-line pt-6">
                <div>
                  <label htmlFor="gift-course" className="block text-sm font-semibold text-ink">
                    Curso a regalar
                  </label>
                  <select
                    id="gift-course"
                    value={courseSlug}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.title} ({c.durationHours} h en vivo)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCourse.levels.length > 1 ? (
                  <div>
                    <label htmlFor="gift-level" className="block text-sm font-semibold text-ink">
                      Nivel del curso
                    </label>
                    <select
                      id="gift-level"
                      value={levelName}
                      onChange={(e) => setLevelName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                    >
                      {selectedCourse.levels.map((lvl) => (
                        <option key={lvl.name} value={lvl.name}>
                          {lvl.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>

              {/* Gate de precio si no tiene sesión ni desbloqueo */}
              {!canSeePrice ? (
                <form onSubmit={handleGateUnlock} className="mt-6 space-y-4 border-t border-line pt-6" noValidate>
                  <div style={honeypotStyle} aria-hidden="true">
                    <label htmlFor="gift-gate-website">Sitio web</label>
                    <input
                      id="gift-gate-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="rounded-2xl border border-[#E5D4B3] bg-[#FBF8F1] p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Lock size={15} className="text-[#9A7432]" aria-hidden />
                      Ingresa tus datos para ver el valor del regalo y continuar
                    </p>
                    <p className="mt-1 text-xs text-mute">
                      Te enviaremos allí el comprobante, el certificado PDF y el enlace único del regalo.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="gate-buyer-name" className="block text-sm font-semibold text-ink">
                      Tu nombre completo
                    </label>
                    <input
                      id="gate-buyer-name"
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Ej. Camila Rojas"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="gate-buyer-email" className="block text-sm font-semibold text-ink">
                      Tu correo electrónico
                    </label>
                    <input
                      id="gate-buyer-email"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="gate-buyer-wa" className="block text-sm font-semibold text-ink">
                      Tu WhatsApp (opcional)
                    </label>
                    <input
                      id="gate-buyer-wa"
                      type="tel"
                      value={buyerWhatsapp}
                      onChange={(e) => setBuyerWhatsapp(e.target.value)}
                      placeholder="+56 9 1234 5678"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  {gateError ? (
                    <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                      {gateError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={gateLoading}
                    className={`${styles.primaryGiftBtn} inline-flex w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60`}
                  >
                    {gateLoading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
                    Ver valor y completar datos del regalo
                    <ArrowRight size={16} aria-hidden />
                  </button>
                </form>
              ) : (
                /* Formulario completo de regalo */
                <form onSubmit={handleGiftCheckout} className="mt-6 space-y-6 border-t border-line pt-6" noValidate>
                  <div style={honeypotStyle} aria-hidden="true">
                    <label htmlFor="gift-website">Sitio web</label>
                    <input
                      id="gift-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Destinatario */}
                  <div className="space-y-4">
                    <h2 className="text-base font-bold text-ink">1. ¿Para quién es el regalo?</h2>
                    <div>
                      <label htmlFor="recipient-name" className="block text-sm font-semibold text-ink">
                        Nombre de quien recibe
                      </label>
                      <input
                        id="recipient-name"
                        type="text"
                        required
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Ej. Matías Soto"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="recipient-email" className="block text-sm font-semibold text-ink">
                          Correo de quien recibe
                        </label>
                        <input
                          id="recipient-email"
                          type="email"
                          required
                          value={recipientEmail}
                          onChange={(e) => setRecipientEmail(e.target.value)}
                          placeholder="destinatario@correo.com"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="recipient-email-confirm" className="block text-sm font-semibold text-ink">
                          Repite el correo
                        </label>
                        <input
                          id="recipient-email-confirm"
                          type="email"
                          required
                          value={recipientEmailConfirm}
                          onChange={(e) => setRecipientEmailConfirm(e.target.value)}
                          placeholder="destinatario@correo.com"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                        />
                      </div>
                    </div>

                    {isSelfGift ? (
                      <p className="rounded-xl border border-[#E5D4B3] bg-[#FBF8F1] px-3.5 py-2.5 text-xs font-medium text-ink">
                        Te lo estás regalando a ti. Podrás abrirlo y activarlo con este mismo correo.
                      </p>
                    ) : null}

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="personal-message" className="block text-sm font-semibold text-ink">
                          Mensaje personal (opcional)
                        </label>
                        <span className="text-xs text-mute">
                          {personalMessage.length}/300
                        </span>
                      </div>
                      <textarea
                        id="personal-message"
                        rows={3}
                        maxLength={300}
                        value={personalMessage}
                        onChange={(e) => setPersonalMessage(e.target.value)}
                        placeholder="Escribe una dedicatoria para que aparezca al abrir el regalo y en el certificado PDF."
                        className="mt-1.5 w-full rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Entrega */}
                  <div className="space-y-3 border-t border-line pt-6">
                    <h2 className="text-base font-bold text-ink">2. ¿Cuándo enviamos el correo de regalo?</h2>
                    <div className="space-y-2.5">
                      {deliveryOptions.map((opt) => (
                        <label
                          key={opt.mode}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                            deliveryMode === opt.mode
                              ? "border-[#134E3A] bg-[#EEF5F2]/60"
                              : "border-line bg-canvas hover:border-ink/25"
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryMode"
                            value={opt.mode}
                            checked={deliveryMode === opt.mode}
                            onChange={() => setDeliveryMode(opt.mode)}
                            className="mt-1 h-4 w-4 accent-[#134E3A]"
                          />
                          <span>
                            <span className="block text-sm font-semibold text-ink">{opt.label}</span>
                            <span className="block text-xs text-mute">{opt.description}</span>
                          </span>
                        </label>
                      ))}
                    </div>

                    {deliveryMode === "custom" ? (
                      <div className="pt-2">
                        <label htmlFor="custom-delivery" className="block text-sm font-semibold text-ink">
                          Fecha y hora (hora de Chile)
                        </label>
                        <input
                          id="custom-delivery"
                          type="datetime-local"
                          required
                          value={customDeliveryLocal}
                          onChange={(e) => setCustomDeliveryLocal(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                        />
                      </div>
                    ) : null}
                  </div>

                  {/* Comprador */}
                  <div className="space-y-4 border-t border-line pt-6">
                    <h2 className="text-base font-bold text-ink">3. Tus datos (quien regala)</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="buyer-name" className="block text-sm font-semibold text-ink">
                          Tu nombre
                        </label>
                        <input
                          id="buyer-name"
                          type="text"
                          required
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="buyer-email" className="block text-sm font-semibold text-ink">
                          Tu correo
                        </label>
                        <input
                          id="buyer-email"
                          type="email"
                          required
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="buyer-whatsapp" className="block text-sm font-semibold text-ink">
                        Tu WhatsApp (opcional)
                      </label>
                      <input
                        id="buyer-whatsapp"
                        type="tel"
                        value={buyerWhatsapp}
                        onChange={(e) => setBuyerWhatsapp(e.target.value)}
                        placeholder="+56 9 1234 5678"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-[#134E3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  {submitError ? (
                    <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                      {submitError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitLoading}
                    className={`${styles.primaryGiftBtn} inline-flex w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60`}
                  >
                    {submitLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" aria-hidden />
                        Preparando pago...
                      </>
                    ) : (
                      <>
                        Ir a pagar regalo con Mercado Pago
                        <ArrowRight size={16} aria-hidden />
                      </>
                    )}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-center text-xs text-mute">
                    <ShieldCheck size={14} className="text-[#134E3A]" aria-hidden />
                    Pago procesado por Mercado Pago. No se te inscribirá a ti en el curso.
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Columna derecha: resumen */}
          <aside className="lg:col-span-5">
            <div className="rounded-3xl border border-line bg-paper p-6 sm:p-7 lg:sticky lg:top-24">
              <p className="text-xs font-bold uppercase tracking-wider text-mute">Resumen del regalo</p>
              <h2 className="mt-2 text-xl font-bold text-ink">{selectedCourse.title}</h2>
              <p className="mt-1 text-sm text-mute">
                {selectedCourse.levels.length > 1 ? `Nivel ${levelName} · ` : ""}
                {selectedCourse.durationHours} horas en vivo por Zoom
              </p>

              {canSeePrice ? (
                <div className="mt-5 border-t border-line pt-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-mute">Total a pagar</span>
                    <div className="text-right">
                      {priceSummary.baseAmount > priceSummary.displayAmount ? (
                        <span className="mr-2 text-sm text-mute line-through">
                          {formatMoneda(priceSummary.displayPais, priceSummary.baseAmount)}
                        </span>
                      ) : null}
                      <span className="text-2xl font-bold text-ink">
                        {formatMoneda(priceSummary.displayPais, priceSummary.displayAmount)}
                      </span>
                    </div>
                  </div>
                  {priceSummary.isUsdConverted ? (
                    <p className="mt-1 text-right text-xs text-mute">
                      Se procesa en CLP ({formatMoneda("cl", priceSummary.clpConverted)}).
                    </p>
                  ) : null}
                  {campaignActive ? (
                    <p className="mt-3 rounded-xl bg-[#FBF8F1] px-3 py-2 text-xs text-[#9A7432]">
                      Campaña Navidad {CAMPANA_REGALOS_CONFIG.finTextoCorto}:{" "}
                      {priceSummary.usedGiftDiscount
                        ? `${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% de descuento de regalo aplicado.`
                        : "el curso conserva su promoción vigente (mayor descuento)."}
                      {" "}Además recibirás un cupón del {CAMPANA_REGALOS_CONFIG.cuponCompradorPct}% para ti.{" "}
                      <Link href="/regalo/bases" className="font-semibold underline">
                        Bases
                      </Link>
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-mute">
                  Completa tu nombre y correo para ver el valor exacto en tu moneda y continuar al pago.
                </div>
              )}

              <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-xs text-mute">
                {cuotasText ? (
                  <li className="flex items-start gap-2">
                    <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
                    <span>Puedes pagar en {cuotasText}.</span>
                  </li>
                ) : null}
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
                  <span>Incluye certificado PDF descargable con código QR y sin precio impreso.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
                  <span>
                    <Link href="/clase-gratis" className="font-semibold text-ink underline underline-offset-2">
                      Clase gratis
                    </Link>{" "}
                    disponible para conocer la metodología en vivo.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
                  <span>Vigencia de 12 meses para que quien lo reciba elija su cohorte.</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
