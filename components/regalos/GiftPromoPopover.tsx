"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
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

  if (!open || typeof document === "undefined") return null;

  const extraPct = CAMPANA_REGALOS_CONFIG.descuentoRegaloPct;
  const buyerCouponPct = CAMPANA_REGALOS_CONFIG.cuponCompradorPct;
  const totalPct = calcularDescuentoTotalRegalo({
    existingDiscountPct,
    giftDiscountPct: extraPct,
    permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
  });

  const modal = (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Beneficios de comprar como regalo"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] overflow-hidden rounded-[24px] border border-line bg-paper text-left shadow-[0_32px_90px_rgba(17,18,20,0.28)]"
      >
        {/* Cabecera festiva verde pino */}
        <div className="relative bg-[#134E3A] px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de regalo"
            className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X size={18} aria-hidden />
          </button>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#F6E7C8]">
            <Gift size={13} aria-hidden />
            Especial Navidad · {CAMPANA_REGALOS_CONFIG.finTextoCorto}
          </span>

          <h3 className="mt-2 pr-8 text-xl font-bold leading-snug tracking-tight text-white">
            {courseTitle
              ? `Regala ${courseTitle}`
              : "Regala un curso en vivo de ProgramBI"}
          </h3>
        </div>

        {/* Cuerpo limpio */}
        <div className="px-6 py-5">
          <div className="grid grid-cols-2 divide-x divide-line border-b border-line pb-4">
            <div className="pr-4">
              <p className="text-3xl font-bold tracking-tight text-[#134E3A] tabular-nums">
                {existingDiscountPct > 0 ? `${totalPct}%` : `+${extraPct}%`}
              </p>
              <p className="mt-1 text-xs leading-snug text-mute">
                {existingDiscountPct > 0
                  ? `dcto. total (+${extraPct}% extra sobre el ${existingDiscountPct}% vigente)`
                  : "dcto. extra al comprar como regalo"}
              </p>
            </div>
            <div className="pl-4">
              <p className="text-3xl font-bold tracking-tight text-[#9A7432] tabular-nums">
                +{buyerCouponPct}%
              </p>
              <p className="mt-1 text-xs leading-snug text-mute">
                cupón personal para tus futuras compras (60 días)
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2 text-xs text-ink">
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
              <span>Certificado PDF imprimible con código QR (sin precio impreso).</span>
            </li>
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
              <span>Envío inmediato o programado para Nochebuena, Navidad o tu fecha.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-[#134E3A]" aria-hidden />
              <span>12 meses de vigencia para que quien lo reciba elija su fecha de inicio.</span>
            </li>
          </ul>

          <div className="mt-5 flex flex-col gap-2">
            <Link
              href={giftHref}
              onClick={() => {
                trackGiftStart({
                  course_slug: courseSlug || "general",
                  location,
                });
                onClose();
              }}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#134E3A] px-5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#0D3A2B]"
            >
              Comprar como regalo
              <ArrowRight size={16} aria-hidden />
            </Link>
            {!courseSlug ? (
              <Link
                href="/regalo"
                onClick={onClose}
                className="inline-flex h-10 w-full items-center justify-center text-xs font-semibold text-ink no-underline hover:text-[#134E3A]"
              >
                Ver catálogo de regalos y cómo funciona
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
