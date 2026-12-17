"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Gift, X } from "lucide-react";
import { CAMPANA_REGALOS_CONFIG } from "@/lib/campanas/regalos-navidad";
import { calcularDescuentoTotalRegalo } from "@/lib/regalos/pricing";
import { trackGiftStart } from "@/lib/analytics/marketing";

export interface GiftPromoPopoverProps {
  open: boolean;
  onClose: () => void;
  placement?: "bottom-right" | "top-right";
  courseSlug?: string;
  courseTitle?: string;
  existingDiscountPct?: number;
  giftHref?: string;
  location?: string;
}

export function GiftPromoPopover({
  open,
  onClose,
  courseSlug,
  courseTitle,
  existingDiscountPct = 0,
  giftHref = "/regalo/comprar",
  location = "gift_popover",
}: GiftPromoPopoverProps) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  const extraPct = CAMPANA_REGALOS_CONFIG.descuentoRegaloPct;
  const buyerCouponPct = CAMPANA_REGALOS_CONFIG.cuponCompradorPct;
  const totalPct = calcularDescuentoTotalRegalo({
    existingDiscountPct,
    giftDiscountPct: extraPct,
    permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
  });

  const modal = (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="gift-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.08 : 0.18 }}
            className="fixed inset-0 z-[100000] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            key="gift-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Beneficios de comprar como regalo"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 14 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={
              reduced
                ? { duration: 0.1 }
                : { type: "spring", stiffness: 360, damping: 30 }
            }
            className="fixed left-1/2 top-1/2 z-[100001] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto"
          >
            <div className="overflow-hidden rounded-[28px] border border-[#E6E2D8] bg-white text-left shadow-[0_30px_90px_rgba(17,18,20,0.32)]">
              {/* Cabecera editorial verde pino */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#134E3A] to-[#0B3325] px-6 pb-6 pt-6 text-white sm:px-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-[#F6E7C8]/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full border border-[#F6E7C8]/15"
                />

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar ventana de regalo"
                  className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
                >
                  <X size={18} aria-hidden />
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6E7C8]/30 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F6E7C8]">
                  <Gift size={12} aria-hidden />
                  Especial Navidad · {CAMPANA_REGALOS_CONFIG.finTextoCorto}
                </span>

                <h3 className="mt-3 pr-8 text-2xl font-bold leading-tight tracking-tight text-white">
                  {courseTitle
                    ? `Regala ${courseTitle}`
                    : "Regala un curso en vivo"}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                  Entrega inmediata o programada, con certificado listo para imprimir.
                </p>
              </div>

              {/* Cuerpo blanco */}
              <div className="px-6 py-6 sm:px-7">
                <div className="grid grid-cols-2 gap-4 border-b border-[#ECEAE4] pb-5">
                  <div>
                    <p className="text-3xl font-bold tracking-tight text-[#134E3A] tabular-nums">
                      {existingDiscountPct > 0 ? `${totalPct}%` : `+${extraPct}%`}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#4B5058]">
                      {existingDiscountPct > 0
                        ? `dcto. total (+${extraPct}% extra sobre el ${existingDiscountPct}% vigente)`
                        : "de descuento extra al comprar como regalo"}
                    </p>
                  </div>
                  <div className="border-l border-[#ECEAE4] pl-4">
                    <p className="text-3xl font-bold tracking-tight text-[#9A7432] tabular-nums">
                      +{buyerCouponPct}%
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#4B5058]">
                      cupón personal para tus próximas compras (60 días)
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5 text-[13px] leading-snug text-[#111214]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#134E3A]">
                      <Check size={12} strokeWidth={2.6} aria-hidden />
                    </span>
                    <span>Certificado PDF imprimible con código QR (sin precio impreso).</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#134E3A]">
                      <Check size={12} strokeWidth={2.6} aria-hidden />
                    </span>
                    <span>Envío al instante o programado para Nochebuena, Navidad o tu fecha.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#134E3A]">
                      <Check size={12} strokeWidth={2.6} aria-hidden />
                    </span>
                    <span>12 meses de vigencia para que quien lo reciba elija cuándo empezar.</span>
                  </li>
                </ul>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Link
                    href={giftHref}
                    onClick={() => {
                      trackGiftStart({
                        course_slug: courseSlug || "general",
                        location,
                      });
                      onClose();
                    }}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#134E3A] px-6 text-sm font-semibold text-white no-underline shadow-[0_10px_24px_rgba(19,78,58,0.28)] transition-colors hover:bg-[#0D3A2B]"
                  >
                    <Gift size={16} aria-hidden />
                    Comprar como regalo
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                  {!courseSlug ? (
                    <Link
                      href="/regalo"
                      onClick={onClose}
                      className="inline-flex h-10 w-full items-center justify-center rounded-full text-xs font-semibold text-[#111214] no-underline transition-colors hover:bg-[#F3F4F6] hover:text-[#134E3A]"
                    >
                      Ver catálogo de regalos y cómo funciona
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
}
