import { CAMPANA_REGALOS_CONFIG } from "@/lib/campanas/regalos-navidad";
import { decryptGiftToken } from "./crypto";
import { buildGiftShareUrl } from "./validation";

export interface CronGiftRow {
  id: string;
  status: string;
  buyer_name: string;
  buyer_email: string;
  recipient_name: string;
  recipient_email: string;
  token_ciphertext: string | null;
  scheduled_delivery_at: string;
  delivered_at: string | null;
  delivery_sending_at: string | null;
  reminder_14d_sent_at: string | null;
  expiry_30d_notice_sent_at: string | null;
  expires_at: string | null;
}

export interface GiftCronDeps {
  now?: () => Date;
  findDueDeliveries: (nowIso: string) => Promise<CronGiftRow[]>;
  claimDeliveryLock: (giftId: string, nowIso: string, staleBeforeIso: string) => Promise<boolean>;
  markDelivered: (giftId: string, nowIso: string) => Promise<void>;
  markDeliveryError: (giftId: string, message: string) => Promise<void>;
  findDue14dReminders: (cutoffIso: string) => Promise<CronGiftRow[]>;
  claim14dReminder: (giftId: string, nowIso: string) => Promise<boolean>;
  findDue30dExpiryNotices: (nowIso: string, windowEndIso: string) => Promise<CronGiftRow[]>;
  claim30dExpiryNotice: (giftId: string, nowIso: string) => Promise<boolean>;
  expireOverdueGifts: (nowIso: string) => Promise<number>;
  sendRecipientDelivery: (params: {
    recipientName: string;
    recipientEmail: string;
    buyerName: string;
    giftUrl: string;
    expiresAtIso: string;
  }) => Promise<void>;
  sendReminder14d: (params: {
    recipientName: string;
    recipientEmail: string;
    buyerName: string;
    giftUrl: string;
    expiresAtIso: string;
  }) => Promise<void>;
  sendExpiry30d: (params: {
    recipientName: string;
    recipientEmail: string;
    buyerName: string;
    giftUrl: string;
    expiresAtIso: string;
  }) => Promise<void>;
}

export interface GiftCronSummary {
  ok: true;
  delivered: number;
  reminders14d: number;
  expiryNotices30d: number;
  expired: number;
  errors: string[];
}

function defaultExpiresIso(now: Date): string {
  const d = new Date(now);
  d.setMonth(d.getMonth() + CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses);
  return d.toISOString();
}

/**
 * Procesa entregas programadas, recordatorios de 14 días, avisos de vencimiento
 * a 30 días y expiración a los 12 meses. Es idempotente mediante locks condicionales por fila.
 */
export async function processGiftCronBatch(deps: GiftCronDeps): Promise<GiftCronSummary> {
  const now = deps.now ? deps.now() : new Date();
  const nowIso = now.toISOString();
  const staleBeforeIso = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const cutoff14dIso = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const window30dEndIso = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  let delivered = 0;
  let reminders14d = 0;
  let expiryNotices30d = 0;
  const errors: string[] = [];

  // 1. Entregas programadas vencidas
  const dueDeliveries = await deps.findDueDeliveries(nowIso);
  for (const gift of dueDeliveries) {
    const token = gift.token_ciphertext ? decryptGiftToken(gift.token_ciphertext) : null;
    if (!token) {
      errors.push(`delivery ${gift.id}: token no disponible`);
      continue;
    }
    const claimed = await deps.claimDeliveryLock(gift.id, nowIso, staleBeforeIso);
    if (!claimed) continue;

    try {
      await deps.sendRecipientDelivery({
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        buyerName: gift.buyer_name,
        giftUrl: buildGiftShareUrl(token, "email"),
        expiresAtIso: gift.expires_at || defaultExpiresIso(now),
      });
      await deps.markDelivered(gift.id, nowIso);
      delivered++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error enviando entrega";
      errors.push(`delivery ${gift.id}: ${msg}`);
      await deps.markDeliveryError(gift.id, msg);
    }
  }

  // 2. Expirar regalos vencidos (> 12 meses) antes de enviar avisos
  const expired = await deps.expireOverdueGifts(nowIso);

  // 3. Recordatorio a los 14 días de entrega si no activó
  const dueReminders = await deps.findDue14dReminders(cutoff14dIso);
  for (const gift of dueReminders) {
    const token = gift.token_ciphertext ? decryptGiftToken(gift.token_ciphertext) : null;
    if (!token) continue;
    const claimed = await deps.claim14dReminder(gift.id, nowIso);
    if (!claimed) continue;

    try {
      await deps.sendReminder14d({
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        buyerName: gift.buyer_name,
        giftUrl: buildGiftShareUrl(token, "email"),
        expiresAtIso: gift.expires_at || defaultExpiresIso(now),
      });
      reminders14d++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error enviando recordatorio";
      errors.push(`reminder ${gift.id}: ${msg}`);
    }
  }

  // 4. Aviso de vencimiento próximo (30 días antes)
  const dueExpiryNotices = await deps.findDue30dExpiryNotices(nowIso, window30dEndIso);
  for (const gift of dueExpiryNotices) {
    const token = gift.token_ciphertext ? decryptGiftToken(gift.token_ciphertext) : null;
    if (!token || !gift.expires_at) continue;
    const claimed = await deps.claim30dExpiryNotice(gift.id, nowIso);
    if (!claimed) continue;

    try {
      await deps.sendExpiry30d({
        recipientName: gift.recipient_name,
        recipientEmail: gift.recipient_email,
        buyerName: gift.buyer_name,
        giftUrl: buildGiftShareUrl(token, "email"),
        expiresAtIso: gift.expires_at,
      });
      expiryNotices30d++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error enviando aviso vencimiento";
      errors.push(`expiry30d ${gift.id}: ${msg}`);
    }
  }

  return {
    ok: true,
    delivered,
    reminders14d,
    expiryNotices30d,
    expired,
    errors: errors.slice(0, 10),
  };
}
