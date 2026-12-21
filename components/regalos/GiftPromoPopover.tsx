"use client";

import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight, X } from "lucide-react";
import { CAMPANA_REGALOS_CONFIG as campaign, TEXTOS_TEMPORADA } from "@/lib/campanas/regalos-navidad";
import { calcularDescuentoTotalRegalo } from "@/lib/regalos/pricing";
import { trackGiftStart } from "@/lib/analytics/marketing";
import s from "./GiftPromoPopover.module.css";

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
  const totalPct = calcularDescuentoTotalRegalo({
    existingDiscountPct,
    giftDiscountPct: campaign.descuentoRegaloPct,
    permitirAcumular: campaign.permitirAcumular,
  });

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className={s.backdrop} />
        <Dialog.Popup aria-modal="true" className={s.popup}>
          <Dialog.Close aria-label="Cerrar ventana de regalo" className={s.close}>
            <X size={19} aria-hidden />
          </Dialog.Close>
          <div className={s.body}>
            <div className={s.art} aria-hidden>
              <div className={s.card}>
                <span><Image src="/images/programbi-symbol.webp" width={19} height={19} alt="" unoptimized />ProgramBI</span>
                <span>Tarjeta regalo</span>
                <i />
              </div>
            </div>
            <p className={s.season}>
              {TEXTOS_TEMPORADA[campaign.temporada].etiqueta} · {campaign.finTextoCorto}
            </p>
            <Dialog.Title className={s.title}>
              {courseTitle ? `Regala ${courseTitle}` : "Regala un curso en vivo"}
            </Dialog.Title>
            <Dialog.Description className={s.description}>
              Envíalo ahora o programa la entrega. Quien lo reciba tendrá {campaign.vigenciaRegaloMeses} meses para elegir cuándo empezar.
            </Dialog.Description>
            <div className={s.benefits}>
              <p>
                <strong>{totalPct}%</strong>
                {existingDiscountPct > 0
                  ? "de descuento total en este regalo"
                  : "de descuento extra al regalar"}
              </p>
              <p>
                <strong>{campaign.cuponCompradorPct}%</strong>
                en un cupón para ti, válido por {campaign.cuponCompradorVigenciaDias} días
              </p>
            </div>
            <p className={s.certificate}>Certificado en PDF con QR y sin precio.</p>
          </div>
          <div className={s.actions}>
            <Link
              href={giftHref}
              onClick={() => {
                trackGiftStart({ course_slug: courseSlug || "general", location });
                onClose();
              }}
              className={s.buy}
            >
              Comprar como regalo <ArrowRight size={18} aria-hidden />
            </Link>
            {!courseSlug && (
              <Link href="/regalo" onClick={onClose} className={s.more}>
                Ver catálogo de regalos
              </Link>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
