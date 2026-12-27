"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Gift, Loader2, ShieldCheck } from "lucide-react";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import header from "@/components/marketing/public/Header.module.css";
import desktop from "@/components/marketing/public/Desktop.module.css";
import type { GiftCheckoutCourse } from "@/lib/regalos/catalogo";
import s from "./GiftCheckout.module.css";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { getAntiBotFields, honeypotStyle } from "@/lib/antibot";
import { captureAndReadAttribution } from "@/lib/utm";
import { getPais, muestraPrecioDirecto, normalizarPais, TIPO_CAMBIO_USD } from "@/config/paises";
import { textoCuotas } from "@/config/cuotas";
import { formatMoneda, precioCurso } from "@/lib/paises/precios";
import { resolverPrecioClp } from "@/lib/pago/precio-clp";
import type { CheckoutPriceOverride, CheckoutPromotion } from "@/lib/pago/catalogo";
import { calcularPrecioRegalo } from "@/lib/regalos/pricing";
import { availableDeliveryOptions, type GiftDeliveryMode } from "@/lib/regalos/validation";
import { CAMPANA_REGALOS_CONFIG } from "@/lib/campanas/regalos-navidad";
import { CLASE_GRATIS_HABILITADA } from "@/config/flags";
import { trackGiftLead, trackLeadSubmit } from "@/lib/analytics/marketing";
import { readBrowserReferralCode } from "@/lib/referrals/cookie";

interface GiftCheckoutClientProps {
  courses: GiftCheckoutCourse[];
  promotions: CheckoutPromotion[];
  priceOverrides: CheckoutPriceOverride[];
  initialCourseSlug?: string;
  initialLevelName?: string;
  initialMessage?: string;
  pais: string;
  isAuthenticated: boolean;
  userEmail: string;
  userName: string;
  campaignActive: boolean;
}

type GiftLevel = GiftCheckoutCourse["levels"][number];

function dateLabel(date: string, short = false) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("es-CL", {
    day: "numeric", month: short ? "short" : "long", year: short ? undefined : "numeric", timeZone: "UTC",
  });
}

export function GiftCheckoutClient({ courses, initialCourseSlug, initialLevelName, ...order }: GiftCheckoutClientProps) {
  const [slug, setSlug] = useState(initialCourseSlug ?? courses[0]?.slug ?? "");
  const [levelName, setLevelName] = useState(initialLevelName);
  const course = courses.find((c) => c.slug === slug);
  const level = levelName
    ? course?.levels.find((l) => l.name.toLowerCase() === levelName.toLowerCase())
    : course?.levels[0];

  return (
    <div className={`${s.page} ${desktop.surface}`}>
      <span hidden className={header.brand} />
      <div className={s.layout}>
        <div className={s.intro}>
          <Link href="/regalo"><ArrowLeft size={16} aria-hidden /> Volver a regalos</Link>
          <h1>Prepara tu regalo</h1>
          <p>Elige el curso y personaliza la tarjeta. Quien la reciba tendrá {CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses} meses para elegir cuándo empezar.</p>
        </div>

        {courses.length ? (
          <section className={s.selection} aria-label="Curso y nivel">
            <div className={s.selectors}>
              <label htmlFor="gift-course">
                Curso
                <span className={s.select}>
                  <span className={s.icon}>
                    {course && ["python", "power-bi", "sql-server", "claude", "excel"].includes(course.slug)
                      ? <SymbolMark slug={course.slug} id="gift-course-icon" />
                      : <Gift size={20} aria-hidden />}
                  </span>
                  <select id="gift-course" value={course?.slug ?? ""} onChange={(e) => {
                    setSlug(e.target.value);
                    setLevelName(undefined);
                  }}>
                    {!course && <option value="" disabled>Elige otro curso</option>}
                    {courses.map((c) => {
                      const start = c === course ? level?.start : c.levels[0].start;
                      return <option value={c.slug} key={c.slug}>{c.title}{start && ` · ${dateLabel(start, true)}`}</option>;
                    })}
                  </select>
                  <ChevronDown size={18} aria-hidden />
                </span>
              </label>
              {course && (
                <label htmlFor="gift-level">
                  Nivel
                  <span className={s.select}>
                    <select id="gift-level" value={level?.name ?? ""} disabled={course.levels.length === 1 && !!level}
                      onChange={(e) => setLevelName(e.target.value)}>
                      {!level && <option value="" disabled>Elige el nivel</option>}
                      {course.levels.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
                    </select>
                    {course.levels.length > 1 || !level ? <ChevronDown size={18} aria-hidden /> : <Check size={17} aria-hidden />}
                  </span>
                </label>
              )}
            </div>
            {level ? (
              <div className={s.schedule} aria-live="polite">
                <span><CalendarDays size={16} aria-hidden />Próximo inicio · {dateLabel(level.start)}</span>
                <span><Clock3 size={16} aria-hidden />{level.hours} h en vivo</span>
              </div>
            ) : (
              <p className={s.notice} role="status">
                {course ? "El nivel del enlace no tiene fechas disponibles. Elige otro nivel para continuar."
                  : "El curso del enlace no tiene fechas disponibles. Elige otro curso para continuar."}
              </p>
            )}
          </section>
        ) : (
          <div className={s.empty}>
            <CalendarDays size={26} aria-hidden />
            <h2>Por ahora no hay fechas disponibles</h2>
            <p>Cuando se publique un nuevo inicio, podrás elegir el curso aquí.</p>
            <Link href="/cursos">Explorar cursos <ArrowRight size={16} aria-hidden /></Link>
          </div>
        )}
        {course && level && <GiftOrder {...order} selectedCourse={course} level={level} />}
        <WhatsAppCta page="/regalo/comprar" country={order.pais} intent="general" courseSlug={course?.slug}
          customText="Hola, necesito ayuda para comprar un curso como regalo." ctaPosition="gift_checkout_help"
          className={s.help}>
          Consultar por WhatsApp
        </WhatsAppCta>
      </div>
    </div>
  );
}

type OrderProps = Omit<GiftCheckoutClientProps, "courses" | "initialLevelName" | "initialCourseSlug"> & {
  selectedCourse: GiftCheckoutCourse;
  level: GiftLevel;
};

function GiftOrder({
  selectedCourse, level, promotions, priceOverrides, pais: rawPais, isAuthenticated, userEmail, userName, campaignActive, initialMessage,
}: OrderProps) {
  const levelName = level.name;
  const pais = normalizarPais(rawPais);
  const { unlocked: priceUnlocked, unlock, savedLead, hydrated } = usePriceUnlock();
  const canSeePrice = isAuthenticated || priceUnlocked || muestraPrecioDirecto(pais);

  const [name, setBuyerName] = useState<string>();
  const [email, setBuyerEmail] = useState<string>();
  const [whatsapp, setBuyerWhatsapp] = useState<string>();
  const buyerName = name ?? (userName || savedLead?.name || "");
  const buyerEmail = email ?? (userEmail || savedLead?.email || "");
  const buyerWhatsapp = whatsapp ?? savedLead?.whatsapp ?? "";

  // Datos de quien recibe
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientEmailConfirm, setRecipientEmailConfirm] = useState("");
  const [personalMessage, setPersonalMessage] = useState(initialMessage ?? "");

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
  const orderForm = useRef<HTMLFormElement>(null);
  const showTotal = useRef(false);

  useEffect(() => {
    if (!canSeePrice || !showTotal.current) return;
    showTotal.current = false;
    const frame = requestAnimationFrame(() => {
      const form = orderForm.current;
      if (!form) return;
      form.focus({ preventScroll: true });
      if (form.getBoundingClientRect().top < 95) form.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [canSeePrice]);

  const priceSummary = useMemo(() => {
    const baseClp = level.price;
    const clpRes = resolverPrecioClp(
      selectedCourse.slug,
      baseClp,
      level.name,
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
  }, [selectedCourse, level, priceOverrides, promotions, campaignActive, pais]);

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
          ...captureAndReadAttribution(),
          landing_path: "/regalo/comprar",
          ...getAntiBotFields(formLoadedAt.current, honeypot),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGateError(data.error || "No pudimos validar tus datos.");
        return;
      }
      showTotal.current = true;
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
          referralCode: readBrowserReferralCode() || null,
          attribution: captureAndReadAttribution(),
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

  const total = (
    <div className={s.total} aria-live="polite">
      <div>
        <span>Total a pagar</span>
        {priceSummary.baseAmount > priceSummary.displayAmount && (
          <del>{formatMoneda(priceSummary.displayPais, priceSummary.baseAmount)}</del>
        )}
        <strong>{formatMoneda(priceSummary.displayPais, priceSummary.displayAmount)}</strong>
      </div>
      {priceSummary.isUsdConverted && <p>Se procesa en CLP ({formatMoneda("cl", priceSummary.clpConverted)}).</p>}
      {cuotasText && <p>Puedes pagar en {cuotasText}.</p>}
    </div>
  );

  const buyer = (
    <section className={s.group}>
      <h2>Tus datos</h2>
      <p>{canSeePrice ? "Te enviaremos el comprobante y una copia de la tarjeta." : "Ingresa tu nombre y correo para ver el precio del regalo."}</p>
      <div className={s.pair}>
        <Field id={canSeePrice ? "buyer-name" : "gate-buyer-name"} label="Nombre completo" autoComplete="name"
          value={buyerName} change={setBuyerName} placeholder="Camila Rojas" />
        <Field id={canSeePrice ? "buyer-email" : "gate-buyer-email"} label="Correo electrónico" autoComplete="email"
          type="email" value={buyerEmail} change={setBuyerEmail} placeholder="tu@correo.com" />
      </div>
      <Field id={canSeePrice ? "buyer-whatsapp" : "gate-buyer-wa"} label="WhatsApp" type="tel" optional autoComplete="tel"
        value={buyerWhatsapp} change={setBuyerWhatsapp} placeholder={pais === "cl" ? "+56 9 1234 5678" : "Incluye el código de país"} />
    </section>
  );

  const loading = gateLoading || submitLoading;
  const error = canSeePrice ? submitError : gateError;

  return (
    <>
      <aside className={s.side} aria-label="Resumen del regalo">
        <div className={s.preview}>
          <div className={s.card} key={selectedCourse.slug} aria-hidden>
            <span className={s.brand}><Image src="/images/programbi-symbol.webp" width={26} height={26} alt="" unoptimized />ProgramBI</span>
            <span className={s.ribbon}><i /></span>
            <div>
              <span>{recipientName.trim() ? `Para ${recipientName.trim()}` : "Tarjeta regalo"}</span>
              <strong>{selectedCourse.title}</strong>
              <span>{levelName} · {level.hours} h en vivo</span>
            </div>
          </div>
        </div>
        <div className={s.summary}>
          {canSeePrice && total}
          {campaignActive && (
            <div className={s.promo}>
              <Gift size={21} aria-hidden />
              <div>
                <strong>{priceSummary.usedGiftDiscount
                  ? `${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% extra ${canSeePrice ? "aplicado" : "al regalar"}`
                  : "Beneficio para ti"}</strong>
                <p>Además, recibirás un cupón del {CAMPANA_REGALOS_CONFIG.cuponCompradorPct}% para tu próxima compra. Promoción {CAMPANA_REGALOS_CONFIG.finTextoCorto}.</p>
              </div>
            </div>
          )}
          <ul>
            <li><Check size={16} aria-hidden />Envío por correo inmediato o programado.</li>
            <li><Check size={16} aria-hidden />Certificado en PDF con QR y sin precio.</li>
            <li><Check size={16} aria-hidden /><span>Clases por Zoom.{CLASE_GRATIS_HABILITADA && <> <Link href="/clase-gratis">Conoce una clase gratis</Link></>}</span></li>
          </ul>
        </div>
      </aside>

      <form ref={orderForm} tabIndex={-1} aria-label={canSeePrice ? "Personaliza tu regalo" : "Consulta el precio"}
        className={s.form} method="post" onSubmit={canSeePrice ? handleGiftCheckout : handleGateUnlock} noValidate>
        <div style={honeypotStyle} aria-hidden="true">
          <label>Sitio web
            <input id={canSeePrice ? "gift-website" : "gift-gate-website"} type="text" tabIndex={-1}
              autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>
        {canSeePrice && (
          <>
            <div className={s.mobileTotal}>{total}</div>
            <section className={s.group}>
              <h2>¿Para quién es?</h2>
              <Field id="recipient-name" label="Nombre de quien recibe" placeholder="Matías Soto"
                value={recipientName} change={setRecipientName} />
              <div className={s.pair}>
                <Field id="recipient-email" type="email" label="Correo de quien recibe" placeholder="matias@correo.com"
                  value={recipientEmail} change={setRecipientEmail} />
                <Field id="recipient-email-confirm" type="email" label="Repite el correo" placeholder="matias@correo.com"
                  value={recipientEmailConfirm} change={setRecipientEmailConfirm} />
              </div>
              {isSelfGift && <p role="status">Es un regalo para ti. Podrás activarlo con este mismo correo.</p>}
              <label htmlFor="personal-message">
                Dedicatoria <span>(opcional)</span>
                <span className={s.counter}>{personalMessage.length}/300</span>
                <textarea id="personal-message" rows={3} maxLength={300} value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder="Escribe un mensaje para acompañar la tarjeta y el certificado." />
              </label>
            </section>

            <fieldset className={s.delivery}>
              <legend>¿Cuándo lo enviamos?</legend>
              <div>
                {deliveryOptions.map((opt) => (
                  <label key={opt.mode}>
                    <input type="radio" name="deliveryMode" value={opt.mode} checked={deliveryMode === opt.mode}
                      onChange={() => setDeliveryMode(opt.mode)} />
                    <span>{opt.label}<small>{opt.description}</small></span>
                  </label>
                ))}
              </div>
              {deliveryMode === "custom" && (
                <Field id="custom-delivery" type="datetime-local" label="Fecha y hora en Chile" value={customDeliveryLocal}
                  change={setCustomDeliveryLocal} />
              )}
            </fieldset>
          </>
        )}
        {buyer}
        {error && <p role="alert" className={s.error}>{error}</p>}
        {canSeePrice && <div className={s.payTotal}>{total}</div>}
        <button className={s.submit} type="submit" disabled={!hydrated || loading}>
          {loading && <Loader2 className="motion-safe:animate-spin" size={18} aria-hidden />}
          {canSeePrice ? (loading ? "Preparando pago…" : "Pagar con Mercado Pago") : "Ver precio y continuar"}
          {!loading && <ArrowRight size={18} aria-hidden />}
        </button>
        <p className={s.hint}><ShieldCheck size={16} aria-hidden />{canSeePrice
          ? "La inscripción es para quien recibe el regalo."
          : "Podrás revisar el total antes de pagar."}</p>
      </form>
    </>
  );
}

function Field({ id, label, change, optional, type = "text", autoComplete = "off", ...props }: {
  id: string;
  label: string;
  change: (value: string) => void;
  optional?: boolean;
  type?: string;
  autoComplete?: string;
  value: string;
  placeholder?: string;
}) {
  return (
    <label htmlFor={id}>
      {label}{optional && <span> (opcional)</span>}
      <input {...props} id={id} type={type} autoComplete={autoComplete} required={!optional}
        onChange={(e) => change(e.target.value)} />
    </label>
  );
}
