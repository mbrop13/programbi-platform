"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import styles from "./regalos.module.css";

export function GiftCorrectEmailClient({
  giftId,
  sig,
  currentEmail,
  canEdit,
}: {
  giftId: string;
  sig: string;
  currentEmail: string;
  canEdit: boolean;
}) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientEmailConfirm, setRecipientEmailConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  if (!canEdit) {
    return (
      <div className={`${styles.giftScope} bg-canvas px-4 py-16 sm:px-6 lg:px-8`}>
        <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-8 text-center">
          <h1 className="text-2xl font-bold text-ink">No es posible cambiar el correo</h1>
          <p className="mt-3 text-sm leading-relaxed text-mute">
            Este regalo ya fue abierto o su estado no permite cambios automáticos. Si necesitas ayuda, escríbenos por WhatsApp.
          </p>
          <Link
            href="/regalo"
            className={`${styles.secondaryGiftBtn} mt-6 inline-flex items-center justify-center rounded-full px-6 text-sm font-semibold no-underline`}
          >
            Volver a Regalos
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/regalos/corregir-correo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          giftId,
          sig,
          recipientEmail: recipientEmail.trim(),
          recipientEmailConfirm: recipientEmailConfirm.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No pudimos actualizar el correo.");
        return;
      }
      setDoneEmail(data.recipientEmail);
    } catch {
      setError("Error de conexión al guardar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${styles.giftScope} bg-canvas px-4 py-16 sm:px-6 lg:px-8`}>
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-7 sm:p-9">
        {doneEmail ? (
          <div className="text-center">
            <CheckCircle2 size={32} className="mx-auto text-[#134E3A]" aria-hidden />
            <h1 className="mt-3 text-2xl font-bold text-ink">Correo actualizado</h1>
            <p className="mt-2 text-sm text-mute">
              Ahora el regalo podrá abrirse con <strong className="text-ink">{doneEmail}</strong>.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-ink">Corregir correo del destinatario</h1>
            <p className="mt-2 text-sm text-mute">
              Correo actual: <strong className="text-ink">{currentEmail}</strong>. Solo puedes modificarlo mientras el regalo no haya sido abierto.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="correct-email" className="block text-sm font-semibold text-ink">
                  Nuevo correo del destinatario
                </label>
                <input
                  id="correct-email"
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="correct-email-confirm" className="block text-sm font-semibold text-ink">
                  Repite el nuevo correo
                </label>
                <input
                  id="correct-email-confirm"
                  type="email"
                  required
                  value={recipientEmailConfirm}
                  onChange={(e) => setRecipientEmailConfirm(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3.5 text-sm"
                />
              </div>
              {error ? (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={loading}
                className={`${styles.primaryGiftBtn} inline-flex w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold`}
              >
                {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
                Actualizar correo
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
