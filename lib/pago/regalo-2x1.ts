import { z } from "zod";
import { codigoFinAno2x1, esCampana2x1, finAno2x1Activa } from "@/lib/campanas/fin-ano-2x1";
import { opcionesRegalo, type Curso2x1 } from "@/lib/campanas/cursos-2x1";
import {
  createGiftSchema,
  normalizeGiftEmail,
  sanitizeGiftMessage,
} from "@/lib/regalos/validation";

const selection = z.object({
  slug: z.string().min(1).max(100),
  levelName: z.string().min(1).max(80),
  friend: z.boolean(),
  recipientName: z.string().max(120).optional(),
  recipientEmail: z.string().max(254).optional(),
  recipientEmailConfirm: z.string().max(254).optional(),
});

export function prepararRegalo2x1(
  input: {
    choice: unknown;
    pais: string;
    commerceOrder: string;
    buyer: { id: string; email: string; name: string };
    paid: { slug: string; levelName: string; pricePerUnit: number }[];
    catalog: Curso2x1[];
    amount: number;
    currency: string;
  },
  now = Date.now()
) {
  if (!finAno2x1Activa(now))
    return { error: "El 2×1 de Fin de Año ya no está disponible. Revisa tu inscripción." };
  if (input.pais !== "cl" || input.currency !== "CLP" || !(input.amount > 0)) {
    return { error: "El 2×1 requiere una compra de cursos en Chile." };
  }
  const result = selection.safeParse(input.choice);
  if (!result.success) return { error: "Elige el curso que quieres recibir de regalo." };
  const choice = result.data;
  const paid = input.paid.map(({ slug, pricePerUnit }) => ({ slug, price: pricePerUnit }));
  const course = opcionesRegalo(input.catalog, paid, choice.friend).find(
    (c) => c.slug === choice.slug && c.levelName === choice.levelName
  );
  if (!course)
    return { error: "Esta combinación no está disponible para el 2×1. Vuelve a elegir tu regalo." };
  const buyer = input.buyer;
  const gift = createGiftSchema.safeParse({
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    courseSlug: course.slug,
    levelName: course.levelName,
    deliveryMode: "now",
    recipientName: choice.friend ? choice.recipientName : buyer.name,
    recipientEmail: choice.friend ? choice.recipientEmail : buyer.email,
    recipientEmailConfirm: choice.friend ? choice.recipientEmailConfirm : buyer.email,
  });
  if (!gift.success)
    return { error: "Revisa el nombre y los correos de la persona que recibirá el regalo." };
  const recipient = normalizeGiftEmail(gift.data.recipientEmail);
  if (choice.friend && recipient === normalizeGiftEmail(buyer.email)) {
    return { error: "Si el regalo es para ti, elige «Para mí» y selecciona otro curso." };
  }
  return {
    row: {
      commerce_order: input.commerceOrder,
      campaign_code: codigoFinAno2x1,
      status: "pendiente_pago",
      course_slug: course.slug,
      course_title: course.title,
      level_name: course.levelName,
      pais: "cl",
      currency: "CLP",
      amount: 0,
      base_amount: course.price,
      gift_discount_pct: 100,
      buyer_user_id: buyer.id,
      buyer_email: normalizeGiftEmail(buyer.email),
      buyer_name: sanitizeGiftMessage(gift.data.buyerName),
      recipient_email: recipient,
      recipient_name: sanitizeGiftMessage(gift.data.recipientName),
      is_self_gift: !choice.friend,
      delivery_mode: "now",
      scheduled_delivery_at: new Date(now).toISOString(),
    },
  };
}

export function esPago2x1(raw: unknown) {
  if (typeof raw !== "string" || !raw.startsWith("{")) return false;
  try {
    const meta = JSON.parse(raw);
    return esCampana2x1(meta?.campaign) && !meta.gift && !meta.refund;
  } catch {
    return false;
  }
}
