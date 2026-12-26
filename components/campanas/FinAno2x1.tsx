"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight, Gift, UserRound, X } from "lucide-react";
import { cierreFinAno2x1 } from "@/lib/campanas/fin-ano-2x1";
import { CuentaRegresiva } from "./CuentaRegresiva";
import s from "./FinAno2x1.module.css";

const imagen = "/images/campanas/fin-ano.svg";
const limite = "Hasta el 31 de diciembre a las 23:59 (Chile)";

export function FinAnoBanner({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className={s.banner}
      onClick={onClick}
      aria-haspopup="dialog"
      data-fin-ano="2x1"
    >
      <Image width={86} height={86} alt="" src={imagen} unoptimized loading="eager" />
      <span className={s.number}><small>Fin de Año</small>2×1</span>
      <span className={s.copy}>
        <strong>Compra un curso y recibe otro de regalo</strong>
        <span>
          Para ti o para un amigo <span aria-hidden>·</span> Hasta el 31 dic.
        </span>
      </span>
      <span className={s.action}>
        <span>Ver oferta</span>
        <ArrowRight size={17} aria-hidden />
      </span>
    </button>
  );
}

type PromoProps = {
  courseTitle?: string;
  courseSlug?: string;
  location: string;
};

export function FinAnoDialog({
  onClose,
  courseTitle,
  courseSlug,
  location,
}: PromoProps & {
  onClose: () => void;
}) {
  const [friend, setFriend] = useState(true);
  const params = new URLSearchParams({
    promo: "fin-ano-2x1",
    para: friend ? "amigo" : "mi",
    pais: "cl",
  });
  if (courseSlug) params.set("curso", courseSlug);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={s.backdrop} />
        <Dialog.Popup className={s.modal}>
          <Dialog.Close className={s.close} aria-label="Cerrar oferta de Fin de Año">
            <X size={19} />
          </Dialog.Close>
          <div className={s.cover}>
            <Image src={imagen} width={190} height={190} alt="" unoptimized />
            <div>
              Fin de Año<strong>2×1</strong>
              <CuentaRegresiva finMs={cierreFinAno2x1} fallback="Hasta el 31 dic." />
            </div>
          </div>
          <div className={s.content}>
            <Dialog.Title className={s.title}>
              Compra un curso y recibe <em>otro de regalo.</em>
            </Dialog.Title>
            <Dialog.Description className={s.desc}>
              {courseTitle
                ? `Inscríbete en ${courseTitle} y elige tu regalo al pagar.`
                : "Elige los dos cursos al pagar. El segundo cuesta $0."}{" "}
              ¿Para quién es?
            </Dialog.Description>
            <div role="group" aria-label="¿Para quién es el segundo curso?" className={s.choices}>
              <button type="button" aria-pressed={!friend} onClick={() => setFriend(false)}>
                <UserRound size={18} aria-hidden />
                Para mí
              </button>
              <button type="button" aria-pressed={friend} onClick={() => setFriend(true)}>
                <Gift size={18} aria-hidden />
                Para un amigo
              </button>
            </div>
            <Link
              href={`/pago?${params}`}
              data-cta-id={`fin_ano_2x1_${location}_${friend ? "amigo" : "personal"}`}
              onClick={onClose}
              className={s.buy}
            >
              Elegir mis cursos <ArrowRight size={19} aria-hidden />
            </Link>
            <p className={s.limit}>
              Un regalo por compra, de igual o menor precio con las ofertas vigentes.
              <br />
              {limite}
            </p>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function FinAnoRegalo({ courseSlug, courseTitle, location }: PromoProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={s.buy} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Gift size={18} aria-hidden /> Quiero el 2×1 <ArrowRight size={16} aria-hidden />
      </button>
      {open && (
        <FinAnoDialog
          onClose={() => setOpen(false)}
          courseSlug={courseSlug}
          courseTitle={courseTitle}
          location={location}
        />
      )}
    </>
  );
}
