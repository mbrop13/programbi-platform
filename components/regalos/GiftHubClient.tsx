"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Gift,
  MailCheck,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import styles from "./regalos.module.css";
import { GiftBoxIllustration } from "./GiftBoxIllustration";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { muestraPrecioDirecto } from "@/config/paises";
import { textoCuotas } from "@/config/cuotas";
import { formatMoneda, precioVenta, type PromocionAplicable } from "@/lib/paises/precios";
import { calcularPrecioRegalo } from "@/lib/regalos/pricing";
import { CAMPANA_REGALOS_CONFIG, type TextosTemporada } from "@/lib/campanas/regalos-navidad";
import { trackGiftStart } from "@/lib/analytics/marketing";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";

export interface GiftHubCourseItem {
  slug: string;
  title: string;
  shortDescription: string;
  durationHours: number;
  basePriceClp: number;
}

export interface GiftFaqItem {
  question: string;
  answer: string;
}

interface GiftHubClientProps {
  courses: GiftHubCourseItem[];
  promotions: PromocionAplicable[];
  campaignActive: boolean;
  lastMinuteActive: boolean;
  seasonText: TextosTemporada;
  faqs: GiftFaqItem[];
}

const CURATED_GROUPS: Array<{
  id: string;
  title: string;
  subtitle: string;
  slugs: string[];
}> = [
  {
    id: "excel",
    title: "Para quien trabaja con Excel",
    subtitle: "Domina hojas de cálculo, automatización y tableros ejecutivos.",
    slugs: ["excel", "power-bi", "access"],
  },
  {
    id: "ia",
    title: "Para quien quiere usar IA",
    subtitle: "Herramientas concretas de inteligencia artificial aplicadas al trabajo diario.",
    slugs: ["claude", "copilot", "ia-productividad", "power-automate"],
  },
  {
    id: "datos",
    title: "Para quien busca trabajo en datos",
    subtitle: "Rutas completas en SQL, Python, análisis y machine learning.",
    slugs: ["analisis-de-datos", "sql-server", "python", "machine-learning"],
  },
  {
    id: "especialidades",
    title: "Para perfiles especializados",
    subtitle: "Aplicaciones reales en minería, finanzas y toma de decisiones.",
    slugs: ["analitica-mineria", "mercado-financiero"],
  },
];

export function GiftHubClient({
  courses,
  promotions,
  campaignActive,
  lastMinuteActive,
  seasonText,
  faqs,
}: GiftHubClientProps) {
  const { unlocked: priceUnlocked } = usePriceUnlock();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const hasSessionCookie =
      typeof document !== "undefined" &&
      document.cookie.split(";").some((c) => c.trim().startsWith("sb-"));
    if (!hasSessionCookie) return;
    import("@/lib/supabase/client").then(({ createClient }) => {
      createClient()
        .auth.getUser()
        .then(({ data }) => {
          setIsLoggedIn(Boolean(data.user));
        })
        .catch(() => {});
    });
  }, []);

  const canSeePrice = isLoggedIn || priceUnlocked || muestraPrecioDirecto("cl");
  const courseMap = new Map(courses.map((c) => [c.slug, c]));
  const cuotasText = textoCuotas("cl");

  return (
    <div className={`${styles.giftScope} bg-canvas text-ink`}>
      {/* Banner de último minuto (visible solo 22 a 24 de diciembre, America/Santiago) */}
      {lastMinuteActive ? (
        <div className={`${styles.pineBanner} px-4 py-3 text-center text-sm font-medium`}>
          <p className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2">
            <Gift size={16} aria-hidden />
            <span>¿Se te olvidó el regalo? Llega en 1 minuto con certificado PDF y enlace único.</span>
            <Link
              href="/regalo/comprar"
              onClick={() => trackGiftStart({ course_slug: "general", location: "last_minute_banner" })}
              className="font-bold text-[#F6E7C8] underline underline-offset-2 hover:text-white"
            >
              Regalar ahora
            </Link>
          </p>
        </div>
      ) : null}

      {/* Hero */}
      <section className={`${styles.heroSurface} border-b border-line px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20`}>
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <span
              className={`${styles.festiveBadge} inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold`}
            >
              <Sparkles size={14} aria-hidden />
              {seasonText.etiqueta}
              {campaignActive ? ` · ${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% de descuento` : ""}
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:leading-[1.08]">
              Regala un curso en vivo de ProgramBI
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-mute sm:text-lg">
              {seasonText.subtitulo} Quien lo recibe abre su regalo con su correo, elige la fecha de inicio que más le acomode y tiene 12 meses para activarlo.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/regalo/comprar"
                onClick={() => trackGiftStart({ course_slug: "general", location: "hub_hero" })}
                className={`${styles.primaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold no-underline`}
              >
                {seasonText.ctaPrincipal}
                <ArrowRight size={16} aria-hidden />
              </Link>
              <a
                href="#como-funciona"
                className={`${styles.secondaryGiftBtn} inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
              >
                Ver cómo funciona
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-mute">
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#134E3A]" aria-hidden />
                Clases en vivo por Zoom
              </span>
              {cuotasText ? (
                <span className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-[#134E3A]" aria-hidden />
                  {cuotasText}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#134E3A]" aria-hidden />
                Certificado PDF imprimible
              </span>
              <Link href="/clase-gratis" className="text-ink underline underline-offset-2 hover:text-[#134E3A]">
                Conoce la clase gratis
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className={`${styles.letterCard} rounded-[28px] p-6 sm:p-8`}>
              <GiftBoxIllustration />
              <div className="mt-4 border-t border-[#E5D4B3]/70 pt-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7432]">
                  Entrega inmediata o programada
                </p>
                <p className="mt-1 text-sm text-mute">
                  Envíalo hoy, el 24 de diciembre a las 20:00, el 25 a las 09:00 o en la fecha que prefieras (hora de Chile).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Campaña de Navidad */}
      {campaignActive ? (
        <section className="border-b border-line bg-paper px-4 py-10 sm:px-6 lg:px-8">
          <div className={`${styles.goldAccentCard} mx-auto flex max-w-[1280px] flex-col gap-5 rounded-3xl p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between`}>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#9A7432]">
                Promoción vigente {CAMPANA_REGALOS_CONFIG.finTextoCorto}
              </p>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% de descuento al comprar como regalo + {CAMPANA_REGALOS_CONFIG.cuponCompradorPct}% para tu próximo curso
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                Durante esta campaña obtienes un {CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% en el curso que regalas (no acumulable con otras promociones vigentes; si el curso ya tiene un descuento mayor, conservas el mejor precio) y recibes un cupón personal del {CAMPANA_REGALOS_CONFIG.cuponCompradorPct}% de un solo uso válido por {CAMPANA_REGALOS_CONFIG.cuponCompradorVigenciaDias} días.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/regalo/comprar"
                onClick={() => trackGiftStart({ course_slug: "general", location: "campaign_banner" })}
                className={`${styles.primaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
              >
                Elegir curso para regalar
                <ArrowRight size={15} aria-hidden />
              </Link>
              <Link
                href="/regalo/bases"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-sm font-semibold text-ink underline underline-offset-4 hover:text-[#134E3A]"
              >
                Ver bases legales
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Cómo funciona */}
      <section id="como-funciona" className="scroll-mt-20 border-b border-line bg-canvas px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Cómo funciona regalar un curso
            </h2>
            <p className="mt-2 text-sm text-mute sm:text-base">
              Todo queda listo en minutos, tanto si quieres entregarlo en persona con certificado impreso como si prefieres enviarlo por correo en una fecha exacta.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5F2] text-sm font-bold text-[#134E3A]">
                1
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Eliges el curso y a quién</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                Seleccionas el curso que quieres regalar, ingresas el correo de quien lo recibe, escribes una dedicatoria y eliges cuándo enviarlo.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5F2] text-sm font-bold text-[#134E3A]">
                2
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Pagas y recibes el certificado</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                Obtienes al instante el enlace único del regalo y el certificado PDF imprimible con código QR (sin precio impreso) para compartirlo por WhatsApp o en persona.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5F2] text-sm font-bold text-[#134E3A]">
                3
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Abre su regalo y activa</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                La persona ingresa al enlace, verifica su correo para abrir la sorpresa y elige la fecha de inicio de ese curso dentro de los próximos 12 meses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Catálogo curado */}
      <section id="cursos-regalo" className="border-b border-line bg-paper px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Elige el curso ideal para regalar
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-mute sm:text-base">
                Todos los cursos incluyen clases en vivo por Zoom, práctica con datos reales y certificado al completar.
              </p>
            </div>
            {!canSeePrice ? (
              <p className="text-xs font-medium text-mute">
                El valor se muestra al ingresar tus datos o al iniciar sesión.
              </p>
            ) : null}
          </div>

          <div className="mt-10 space-y-12">
            {CURATED_GROUPS.map((group) => {
              const items = group.slugs
                .map((s) => courseMap.get(s))
                .filter((c): c is GiftHubCourseItem => Boolean(c));
              if (items.length === 0) return null;

              return (
                <div key={group.id}>
                  <div className="mb-5 border-b border-line pb-3">
                    <h3 className="text-xl font-bold tracking-tight text-ink">{group.title}</h3>
                    <p className="mt-1 text-sm text-mute">{group.subtitle}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((course) => {
                      const promoPrice = precioVenta("cl", course.slug, promotions) ?? course.basePriceClp;
                      const giftPrice = calcularPrecioRegalo({
                        basePrice: course.basePriceClp,
                        promoPrice,
                        campanaActiva: campaignActive,
                        descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
                        permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
                        decimales: 0,
                      });

                      return (
                        <article
                          key={course.slug}
                          className="flex flex-col justify-between rounded-2xl border border-line bg-canvas p-5 transition-colors hover:border-ink/25"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-mute">
                              <span className="inline-flex items-center gap-1 font-medium">
                                <Clock size={13} aria-hidden />
                                {course.durationHours} horas en vivo
                              </span>
                              {campaignActive && giftPrice.usedGiftDiscount ? (
                                <span className="rounded-full bg-[#EEF5F2] px-2.5 py-0.5 font-semibold text-[#134E3A]">
                                  {CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% dto. regalo
                                </span>
                              ) : null}
                            </div>
                            <h4 className="mt-3 text-lg font-bold tracking-tight text-ink">
                              {course.title}
                            </h4>
                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mute">
                              {course.shortDescription}
                            </p>
                          </div>

                          <div className="mt-5 border-t border-line pt-4">
                            {canSeePrice ? (
                              <p className="mb-3 flex items-baseline gap-2">
                                <span className="text-lg font-bold text-ink">
                                  {formatMoneda("cl", giftPrice.finalPrice)}
                                </span>
                                {giftPrice.finalPrice < course.basePriceClp ? (
                                  <span className="text-xs text-mute line-through">
                                    {formatMoneda("cl", course.basePriceClp)}
                                  </span>
                                ) : null}
                              </p>
                            ) : null}

                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/regalo/comprar?curso=${encodeURIComponent(course.slug)}`}
                                onClick={() =>
                                  trackGiftStart({
                                    course_slug: course.slug,
                                    location: `hub_group_${group.id}`,
                                  })
                                }
                                className={`${styles.primaryGiftBtn} inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold no-underline sm:text-sm`}
                              >
                                <Gift size={14} aria-hidden />
                                Comprar como regalo
                              </Link>
                              <Link
                                href={`/cursos/${course.slug}`}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line bg-paper px-3.5 text-xs font-semibold text-ink no-underline hover:bg-wash"
                              >
                                Ver temario
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Beneficios reales */}
      <section className="border-b border-line bg-canvas px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Todo lo que incluye un regalo ProgramBI
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Calendar,
                title: "12 meses de vigencia",
                desc: "Quien recibe el regalo puede abrirlo y elegir su fecha de inicio hasta un año después de la compra.",
              },
              {
                icon: MailCheck,
                title: "Entrega programada en hora de Chile",
                desc: "Envíalo al instante o programa la entrega para Nochebuena, Navidad o el día que prefieras.",
              },
              {
                icon: Award,
                title: "Certificado imprimible con QR",
                desc: "Descarga un certificado PDF listo para imprimir o compartir, sin precio impreso.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line bg-paper p-6">
                  <Icon size={20} className="text-[#134E3A]" aria-hidden />
                  <h3 className="mt-3 text-base font-bold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mute">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bloque corporativo (5+ regalos) */}
      <section className="border-b border-line bg-paper px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 rounded-3xl border border-line bg-canvas p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
              <Building2 size={15} aria-hidden />
              Para equipos y empresas
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              ¿Quieres regalar 5 o más cursos a tu equipo?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mute sm:text-base">
              Preparamos paquetes corporativos con factura y descuento por volumen a cotizar según el tamaño de tu equipo y los cursos elegidos.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
            <Link
              href="/empresas"
              className={`${styles.primaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
            >
              Cotizar para empresas
              <ArrowRight size={15} aria-hidden />
            </Link>
            <WhatsAppCta
              page="/regalo"
              intent="empresas"
              country="cl"
              ctaPosition="otros"
              customText="Hola, quiero cotizar regalos corporativos (5 o más cursos) para mi equipo."
              className={`${styles.secondaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold no-underline`}
            >
              <MessageCircle size={16} aria-hidden />
              Consultar por WhatsApp
            </WhatsAppCta>
          </div>
        </div>
      </section>

      {/* FAQ visible */}
      <section className="bg-canvas px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Preguntas frecuentes sobre regalos
          </h2>
          <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-paper">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left text-sm font-semibold text-ink sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-mute transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-2 pb-1 text-sm leading-relaxed text-mute">{faq.answer}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
          {campaignActive ? (
            <p className="mt-6 text-center text-xs text-mute">
              Promoción sujeta a{" "}
              <Link href="/regalo/bases" className="font-semibold text-ink underline underline-offset-2">
                bases legales de Regalos de Navidad 2026
              </Link>
              .
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
