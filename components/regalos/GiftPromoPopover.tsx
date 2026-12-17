"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Gift, X } from "lucide-react";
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
  placement = "bottom-right",
  courseSlug,
  courseTitle,
  existingDiscountPct = 0,
  giftHref = "/regalo/comprar",
  location = "gift_popover",
}: GiftPromoPopoverProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const extraPct = CAMPANA_REGALOS_CONFIG.descuentoRegaloPct;
  const buyerCouponPct = CAMPANA_REGALOS_CONFIG.cuponCompradorPct;
  const totalPct = calcularDescuentoTotalRegalo({
    existingDiscountPct,
    giftDiscountPct: extraPct,
    permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
  });

  const desktopPosClass =
    placement === "top-right"
      ? "sm:bottom-24 sm:top-auto sm:right-6"
      : "sm:top-[80px] sm:bottom-auto sm:right-6";

  const content = (
    <>
      <div
        className="fixed inset-0 z-[65] bg-ink/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Beneficios de comprar como regalo"
        className={`fixed inset-x-0 bottom-0 z-[70] rounded-t-[26px] border-t border-line bg-paper px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-left shadow-[0_-18px_50px_rgba(17,18,20,0.18)] sm:inset-x-auto ${desktopPosClass} sm:w-[360px] sm:rounded-[22px] sm:border sm:p-5 sm:shadow-[0_24px_64px_rgba(17,18,20,0.14)]`}
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#134E3A]">
            <Gift size={13} aria-hidden />
            Navidad · {CAMPANA_REGALOS_CONFIG.finTextoCorto}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso de regalo"
            className="inline-flex size-8 items-center justify-center rounded-full text-mute transition-colors hover:bg-wash hover:text-ink"
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight text-ink">
          {courseTitle
            ? `Regala ${courseTitle}`
            : "Regala un curso en vivo"}
        </h3>

        <div className="mt-3.5 grid grid-cols-2 divide-x divide-line border-y border-line py-3.5">
          <div className="pr-3.5">
            <p className="text-2xl font-bold tracking-tight text-[#134E3A] tabular-nums">
              {existingDiscountPct > 0 ? `${totalPct}%` : `+${extraPct}%`}
            </p>
            <p className="mt-1 text-xs leading-snug text-mute">
              {existingDiscountPct > 0
                ? `dcto. total (+${extraPct}% extra sobre el ${existingDiscountPct}% vigente)`
                : "dcto. extra al comprar como regalo"}
            </p>
          </div>
          <div className="pl-3.5">
            <p className="text-2xl font-bold tracking-tight text-[#9A7432] tabular-nums">
              +{buyerCouponPct}%
            </p>
            <p className="mt-1 text-xs leading-snug text-mute">
              cupón personal para tus próximas compras · 60 días
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-mute">
          Certificado PDF imprimible · Entrega programada · 12 meses para activar.
        </p>

        <div className="mt-4 flex flex-col gap-2">
          <Link
            href={giftHref}
            onClick={() => {
              trackGiftStart({
                course_slug: courseSlug || "general",
                location,
              });
              onClose();
            }}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#134E3A] px-5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#0D3A2B]"
          >
            Comprar como regalo
            <ArrowRight size={15} aria-hidden />
          </Link>
          {!courseSlug ? (
            <Link
              href="/regalo"
              onClick={onClose}
              className="inline-flex h-9 w-full items-center justify-center text-xs font-semibold text-ink no-underline hover:text-[#134E3A]"
            >
              Ver catálogo y cómo funciona
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );

  return createPortal(content, document.body);
}
