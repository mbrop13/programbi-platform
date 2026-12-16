"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Gift, Sparkles, Ticket, X } from "lucide-react";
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

  if (!open) return null;

  const extraPct = CAMPANA_REGALOS_CONFIG.descuentoRegaloPct;
  const buyerCouponPct = CAMPANA_REGALOS_CONFIG.cuponCompradorPct;
  const totalPct = calcularDescuentoTotalRegalo({
    existingDiscountPct,
    giftDiscountPct: extraPct,
    permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
  });

  const posClass =
    placement === "top-right"
      ? "bottom-[calc(100%+12px)] right-0"
      : "top-[calc(100%+10px)] right-0";

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label="Beneficios de comprar como regalo"
        className={`absolute ${posClass} z-50 w-[min(340px,calc(100vw-1.5rem))] rounded-2xl border border-[#E5D4B3] bg-paper p-4 text-left shadow-[0_22px_54px_rgba(17,18,20,0.18)]`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#134E3A]/20 bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#134E3A]">
            <Sparkles size={12} aria-hidden />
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

        <h3 className="mt-2.5 text-[15px] font-bold leading-snug text-ink">
          {courseTitle
            ? `Regala ${courseTitle} con descuento extra`
            : "Regala un curso en vivo de ProgramBI"}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="rounded-xl border border-[#134E3A]/15 bg-[#EEF5F2]/80 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
              <Gift size={14} aria-hidden />
              {existingDiscountPct > 0
                ? `${totalPct}% de descuento total al regalar`
                : `${extraPct}% de descuento al comprar como regalo`}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#2C4A3E]">
              {existingDiscountPct > 0
                ? `Suma +${extraPct}% extra sobre el ${existingDiscountPct}% ya aplicado en este curso.`
                : `Aplica +${extraPct}% extra sobre el valor vigente de cualquier curso.`}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5D4B3] bg-[#FBF8F1] px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#9A7432]">
              <Ticket size={14} aria-hidden />
              +{buyerCouponPct}% para tus futuras compras
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B5731]">
              Al comprar el regalo recibes un código personal del {buyerCouponPct}% de descuento para un próximo curso (válido 60 días).
            </p>
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-mute">
          Incluye certificado PDF imprimible, entrega programada y 12 meses para activar.
        </p>

        <div className="mt-3.5 flex flex-col gap-2">
          <Link
            href={giftHref}
            onClick={() => {
              trackGiftStart({
                course_slug: courseSlug || "general",
                location,
              });
              onClose();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#134E3A] px-4 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#0D3A2B]"
          >
            <Gift size={15} aria-hidden />
            Comprar como regalo
            <ArrowRight size={14} aria-hidden />
          </Link>
          {!courseSlug ? (
            <Link
              href="/regalo"
              onClick={onClose}
              className="inline-flex min-h-[36px] w-full items-center justify-center text-xs font-semibold text-ink underline underline-offset-2 hover:text-[#134E3A]"
            >
              Ver catálogo y cómo funciona
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}
