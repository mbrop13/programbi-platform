import assert from "node:assert/strict";
import { processGiftCronBatch, type CronGiftRow } from "@/lib/regalos/cron";
import { encryptGiftToken, generateGiftToken } from "@/lib/regalos/crypto";

const token = generateGiftToken();
const baseNow = new Date("2026-12-24T23:05:00.000Z");

const store: CronGiftRow[] = [
  {
    id: "g-due",
    status: "pagado",
    buyer_name: "Ana",
    buyer_email: "ana@test.cl",
    recipient_name: "Luis",
    recipient_email: "luis@test.cl",
    token_ciphertext: encryptGiftToken(token),
    scheduled_delivery_at: "2026-12-24T23:00:00.000Z",
    delivered_at: null,
    delivery_sending_at: null,
    reminder_14d_sent_at: null,
    expiry_30d_notice_sent_at: null,
    expires_at: "2027-12-20T00:00:00.000Z",
  },
  {
    id: "g-rem14",
    status: "entregado",
    buyer_name: "Ana",
    buyer_email: "ana@test.cl",
    recipient_name: "Pedro",
    recipient_email: "pedro@test.cl",
    token_ciphertext: encryptGiftToken(token),
    scheduled_delivery_at: "2026-12-01T00:00:00.000Z",
    delivered_at: "2026-12-01T00:00:00.000Z",
    delivery_sending_at: null,
    reminder_14d_sent_at: null,
    expiry_30d_notice_sent_at: null,
    expires_at: "2027-12-01T00:00:00.000Z",
  },
  {
    id: "g-exp30",
    status: "abierto",
    buyer_name: "Ana",
    buyer_email: "ana@test.cl",
    recipient_name: "Sofía",
    recipient_email: "sofia@test.cl",
    token_ciphertext: encryptGiftToken(token),
    scheduled_delivery_at: "2026-01-10T00:00:00.000Z",
    delivered_at: "2026-01-10T00:00:00.000Z",
    delivery_sending_at: null,
    reminder_14d_sent_at: "2026-01-25T00:00:00.000Z",
    expiry_30d_notice_sent_at: null,
    expires_at: "2027-01-10T00:00:00.000Z",
  },
  {
    id: "g-overdue",
    status: "entregado",
    buyer_name: "Ana",
    buyer_email: "ana@test.cl",
    recipient_name: "Diego",
    recipient_email: "diego@test.cl",
    token_ciphertext: encryptGiftToken(token),
    scheduled_delivery_at: "2025-12-01T00:00:00.000Z",
    delivered_at: "2025-12-01T00:00:00.000Z",
    delivery_sending_at: null,
    reminder_14d_sent_at: "2025-12-15T00:00:00.000Z",
    expiry_30d_notice_sent_at: "2026-11-01T00:00:00.000Z",
    expires_at: "2026-12-01T00:00:00.000Z",
  },
];

let deliveryMails = 0;
let reminderMails = 0;
let expiryMails = 0;

function makeDeps() {
  return {
    now: () => baseNow,
    findDueDeliveries: async (nowIso: string) =>
      store.filter(
        (g) => g.status === "pagado" && !g.delivered_at && g.scheduled_delivery_at <= nowIso
      ),
    claimDeliveryLock: async (giftId: string, nowIso: string) => {
      const row = store.find((g) => g.id === giftId);
      if (!row || row.status !== "pagado" || row.delivered_at || row.delivery_sending_at) {
        return false;
      }
      row.delivery_sending_at = nowIso;
      return true;
    },
    markDelivered: async (giftId: string, nowIso: string) => {
      const row = store.find((g) => g.id === giftId)!;
      row.status = "entregado";
      row.delivered_at = nowIso;
      row.delivery_sending_at = null;
    },
    markDeliveryError: async () => {},
    findDue14dReminders: async (cutoffIso: string) =>
      store.filter(
        (g) =>
          (g.status === "entregado" || g.status === "abierto") &&
          !g.reminder_14d_sent_at &&
          g.delivered_at !== null &&
          g.delivered_at <= cutoffIso
      ),
    claim14dReminder: async (giftId: string, nowIso: string) => {
      const row = store.find((g) => g.id === giftId);
      if (!row || row.reminder_14d_sent_at) return false;
      row.reminder_14d_sent_at = nowIso;
      return true;
    },
    findDue30dExpiryNotices: async (nowIso: string, windowEndIso: string) =>
      store.filter(
        (g) =>
          ["pagado", "entregado", "abierto"].includes(g.status) &&
          !g.expiry_30d_notice_sent_at &&
          g.expires_at !== null &&
          g.expires_at > nowIso &&
          g.expires_at <= windowEndIso
      ),
    claim30dExpiryNotice: async (giftId: string, nowIso: string) => {
      const row = store.find((g) => g.id === giftId);
      if (!row || row.expiry_30d_notice_sent_at) return false;
      row.expiry_30d_notice_sent_at = nowIso;
      return true;
    },
    expireOverdueGifts: async (nowIso: string) => {
      let count = 0;
      for (const row of store) {
        if (
          ["pagado", "entregado", "abierto"].includes(row.status) &&
          row.expires_at &&
          row.expires_at <= nowIso
        ) {
          row.status = "expirado";
          count++;
        }
      }
      return count;
    },
    sendRecipientDelivery: async () => {
      deliveryMails++;
    },
    sendReminder14d: async () => {
      reminderMails++;
    },
    sendExpiry30d: async () => {
      expiryMails++;
    },
  };
}

// Ejecutar dos veces concurrentemente: debe enviar exactamente 1 correo de cada tipo
const [res1, res2] = await Promise.all([
  processGiftCronBatch(makeDeps()),
  processGiftCronBatch(makeDeps()),
]);

assert.equal(deliveryMails, 1);
assert.equal(reminderMails, 1);
assert.equal(expiryMails, 1);
assert.equal(res1.expired + res2.expired, 1);
assert.equal(store.find((g) => g.id === "g-overdue")?.status, "expirado");

console.log("✔ cron-idempotency.test.ts");
