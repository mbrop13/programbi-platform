"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Gift,
  Mail,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import styles from "./regalos.module.css";
import { trackGiftShared } from "@/lib/analytics/marketing";
import { formatFechaChile, formatFechaCortaChile } from "@/lib/campanas/regalos-navidad";

interface GiftConfirmationClientProps {
  estado: "success" | "pending" | "rejected" | "cancelled" | "error";
  orderId: string;
  courseSlug?: string;
  courseTitle?: string;
  levelName?: string | null;
  buyerName?: string;
  recipientName?: string;
  recipientEmail?: string;
  giftShareUrlCopy?: string;
  giftShareUrlWhatsapp?: string;
  certificateUrl?: string;
  scheduledDeliveryAtIso?: string;
  isImmediateDelivery?: boolean;
  expiresAtIso?: string;
  buyerCoupon?: {
    code: string;
    discountPercentage: number;
    expiresAtIso: string;
  } | null;
  editRecipientSig?: string | null;
  giftId?: string;
  canCorrectRecipientEmail?: boolean;
}

export function GiftConfirmationClient({
  estado,
  orderId,
  courseSlug,
  courseTitle,
  levelName,
  recipientName,
  recipientEmail: initialRecipientEmail,
  giftShareUrlCopy,
  giftShareUrlWhatsapp,
  certificateUrl,
  scheduledDeliveryAtIso,
  isImmediateDelivery,
  expiresAtIso,
  buyerCoupon,
  editRecipientSig,
  giftId,
  canCorrectRecipientEmail,
}: GiftConfirmationClientProps) {
  const [copied, setCopied] = useState(false);
  const [couponCopied, setCouponCopied] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(initialRecipientEmail || "");
  const [showCorrectForm, setShowCorrectForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newEmailConfirm, setNewEmailConfirm] = useState("");
  const [correctLoading, setCorrectLoading] = useState(false);
  const [correctMsg, setCorrectMsg] = useState<string | null>(null);

  if (estado !== "success") {
    return (
      <div className={`${styles.giftScope} bg-canvas px-4 py-14 sm:px-6 lg:px-8`}>
        <div className="mx-auto max-w-xl rounded-3xl border border-line bg-paper p-7 text-center sm:p-10">
          <h1 className="text-2xl font-bold text-ink">
            {estado === "pending"
              ? "Estamos confirmando tu pago"
              : "No pudimos completar el pago"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-mute">
            {estado === "pending"
              ? "Apenas Mercado Pago confirme el pago, te enviaremos por correo el enlace único del regalo y el certificado PDF."
              : "Tu pago no se completó. Puedes volver a intentarlo cuando quieras."}
          </p>
          {orderId ? (
            <p className="mt-3 text-xs text-mute">Orden: {orderId}</p>
          ) : null}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/regalo/comprar"
              className={`${styles.primaryGiftBtn} inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
            >
              Volver a intentar
            </Link>
            <Link
              href="/regalo"
              className={`${styles.secondaryGiftBtn} inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
            >
              Ir a Regalos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleCopyUrl = async () => {
    if (!giftShareUrlCopy) return;
    try {
      await navigator.clipboard.writeText(giftShareUrlCopy);
      setCopied(true);
      trackGiftShared({ method: "copy", course_slug: courseSlug });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  };

  const handleCopyCoupon = async () => {
    if (!buyerCoupon?.code) return;
    try {
      await navigator.clipboard.writeText(buyerCoupon.code);
      setCouponCopied(true);
      setTimeout(() => setCouponCopied(false), 2500);
    } catch {
      /* ignore */
    }
  };

  const handleCorrectEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftId || !editRecipientSig) return;
    setCorrectLoading(true);
    setCorrectMsg(null);
    try {
      const res = await fetch("/api/regalos/corregir-correo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          giftId,
          sig: editRecipientSig,
          recipientEmail: newEmail.trim(),
          recipientEmailConfirm: newEmailConfirm.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCorrectMsg(data.error || "No pudimos actualizar el correo.");
        return;
      }
      setRecipientEmail(data.recipientEmail);
      setShowCorrectForm(false);
      setNewEmail("");
      setNewEmailConfirm("");
      setCorrectMsg("Correo del destinatario actualizado.");
    } catch {
      setCorrectMsg("Error de conexión al actualizar el correo.");
    } finally {
      setCorrectLoading(false);
    }
  };

  const whatsappHref = giftShareUrlWhatsapp
    ? `https://wa.me/?text=${encodeURIComponent(
        `¡Tengo un regalo para ti! Ábrelo aquí: ${giftShareUrlWhatsapp}`
      )}`
    : "#";

  return (
    <div className={`${styles.giftScope} bg-canvas px-4 py-12 sm:px-6 lg:px-8`}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className={`${styles.letterCard} rounded-3xl p-6 sm:p-10`}>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E0F2FE] px-3.5 py-1 text-xs font-bold text-[#0B63C5]">
            <Gift size={14} aria-hidden />
            Regalo confirmado
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            ¡Tu regalo está listo para {recipientName || "sorprender"}!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Curso regalado: <strong className="text-ink">{courseTitle}</strong>
            {levelName && levelName !== "Básico" ? ` (${levelName})` : ""}. Orden{" "}
            <span className="font-mono text-xs">{orderId}</span>.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-line bg-canvas p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-mute">Destinatario</span>
              <span className="font-semibold text-ink">{recipientName}</span>
              <span className="block break-all text-xs text-mute">{recipientEmail}</span>
            </div>
            <div>
              <span className="block text-xs font-medium text-mute">Entrega por correo</span>
              <span className="font-semibold text-ink">
                {isImmediateDelivery
                  ? "Enviado ahora mismo"
                  : scheduledDeliveryAtIso
                    ? formatFechaChile(scheduledDeliveryAtIso)
                    : "Programada"}
              </span>
              {expiresAtIso ? (
                <span className="block text-xs text-mute">
                  Vigencia hasta el {formatFechaCortaChile(expiresAtIso)}
                </span>
              ) : null}
            </div>
          </div>

          {giftShareUrlCopy ? (
            <div className="mt-6 space-y-3">
              <p className="text-sm font-semibold text-ink">Enlace único del regalo</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  value={giftShareUrlCopy}
                  aria-label="Enlace único del regalo"
                  className="min-h-[44px] flex-1 rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs text-ink"
                />
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className={`${styles.secondaryGiftBtn} inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold`}
                >
                  {copied ? <Check size={16} className="text-[#0B63C5]" aria-hidden /> : <Copy size={16} aria-hidden />}
                  {copied ? "Copiado" : "Copiar enlace"}
                </button>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGiftShared({ method: "whatsapp", course_slug: courseSlug })}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#15803D] px-5 text-sm font-semibold text-white no-underline hover:bg-[#126c34]"
                >
                  <MessageCircle size={16} aria-hidden />
                  Compartir por WhatsApp
                </a>
                {certificateUrl ? (
                  <a
                    href={certificateUrl}
                    onClick={() => trackGiftShared({ method: "pdf", course_slug: courseSlug })}
                    className={`${styles.primaryGiftBtn} inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold no-underline`}
                  >
                    <Download size={16} aria-hidden />
                    Descargar certificado (PDF)
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-mute">
              Tu regalo se está procesando. Recibirás el enlace y el certificado PDF en tu correo en unos segundos.
            </p>
          )}

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-mute">
            <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[#0284C7]" aria-hidden />
            <span>
              Aviso importante: quien tenga el enlace igual necesitará ingresar el correo{" "}
              <strong className="text-ink">{recipientEmail}</strong> para abrir el regalo.
            </span>
          </div>

          {canCorrectRecipientEmail && editRecipientSig ? (
            <div className="mt-4 border-t border-line pt-4">
              {!showCorrectForm ? (
                <button
                  type="button"
                  onClick={() => setShowCorrectForm(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-2"
                >
                  <Mail size={14} aria-hidden />
                  ¿Te equivocaste en el correo del destinatario? Corrígelo aquí
                </button>
              ) : (
                <form onSubmit={handleCorrectEmail} className="space-y-3 rounded-2xl border border-line bg-canvas p-4">
                  <p className="text-xs font-semibold text-ink">
                    Corregir correo del destinatario (solo disponible antes de que abra el regalo)
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="Nuevo correo"
                      className="min-h-[44px] rounded-xl border border-line bg-paper px-3 text-sm"
                    />
                    <input
                      type="email"
                      required
                      value={newEmailConfirm}
                      onChange={(e) => setNewEmailConfirm(e.target.value)}
                      placeholder="Repite el nuevo correo"
                      className="min-h-[44px] rounded-xl border border-line bg-paper px-3 text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={correctLoading}
                      className={`${styles.primaryGiftBtn} rounded-full px-4 text-xs font-semibold`}
                    >
                      {correctLoading ? "Guardando..." : "Guardar correo"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCorrectForm(false)}
                      className={`${styles.secondaryGiftBtn} rounded-full px-4 text-xs font-semibold`}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
              {correctMsg ? (
                <p className="mt-2 text-xs font-semibold text-[#0B63C5]">{correctMsg}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        {buyerCoupon ? (
          <div className={`${styles.goldAccentCard} rounded-3xl p-6 sm:p-8`}>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              Cupón para tu próximo curso
            </p>
            <h2 className="mt-1 text-lg font-bold text-ink">
              Tienes un {buyerCoupon.discountPercentage}% de descuento para ti
            </h2>
            <p className="mt-1.5 text-sm text-mute">
              Personal para tu correo, de un solo uso y válido hasta el{" "}
              {formatFechaCortaChile(buyerCoupon.expiresAtIso)}.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="rounded-xl border border-[#BAE6FD] bg-paper px-4 py-2.5 font-mono text-base font-bold tracking-wider text-[#0B63C5]">
                {buyerCoupon.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCoupon}
                className={`${styles.secondaryGiftBtn} inline-flex items-center gap-2 rounded-xl px-4 text-xs font-semibold`}
              >
                {couponCopied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                {couponCopied ? "Cupón copiado" : "Copiar cupón"}
              </button>
              <Link
                href="/cursos"
                className="inline-flex min-h-[44px] items-center text-xs font-semibold text-ink underline underline-offset-2"
              >
                Ver cursos para usar mi cupón
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
