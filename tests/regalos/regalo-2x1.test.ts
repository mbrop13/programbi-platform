import assert from "node:assert/strict";
import { esPago2x1, prepararRegalo2x1 } from "@/lib/pago/regalo-2x1";
import { codigoFinAno2x1, cierreFinAno2x1 } from "@/lib/campanas/fin-ano-2x1";
import { codigoNavidad2x1 } from "@/lib/campanas/navidad-2x1";
import { opcionesRegalo } from "@/lib/campanas/cursos-2x1";

const now = cierreFinAno2x1 - 1;
const choice = { slug: "python", levelName: "Básico", friend: false };
const catalog = [
  { slug: "claude", levelName: "Completo", title: "Claude", price: 169000, start: "2027-01-12" },
  { slug: "python", levelName: "Básico", title: "Python", price: 169000, start: "2027-01-14" },
  { slug: "sql", levelName: "Básico", title: "SQL", price: 149000, start: "2027-01-15" },
  { slug: "datos", levelName: "Avanzado", title: "Datos", price: 338000, start: "2027-01-16" },
];
const order = {
  pais: "cl",
  currency: "CLP",
  commerceOrder: "orden-test",
  amount: 169000,
  buyer: { id: "id", name: "Juan Test", email: "juan@example.com" },
  paid: [{ slug: "claude", levelName: "Completo", pricePerUnit: 169000 }],
  catalog,
  choice,
};
const friend = {
  slug: "claude",
  levelName: "Completo",
  friend: true,
  recipientName: "Ana Test",
  recipientEmail: "Ana@example.com",
  recipientEmailConfirm: "ana@example.com",
};
assert.deepEqual(
  opcionesRegalo(catalog, [{ slug: "claude", price: 169000 }], false).map((c) => c.slug),
  ["python", "sql"]
);
const gift = prepararRegalo2x1(order, now).row;
assert.equal(gift?.recipient_email, order.buyer.email);
assert.equal(gift?.amount, 0);
assert.equal(gift?.base_amount, 169000);
assert.equal(gift?.status, "pendiente_pago");
assert.equal(gift?.is_self_gift, true);
assert.equal(gift?.campaign_code, codigoFinAno2x1);
assert.equal(
  prepararRegalo2x1({ ...order, choice: friend }, now).row?.recipient_email,
  "ana@example.com"
);
assert.ok(prepararRegalo2x1(order, cierreFinAno2x1).error);
for (const invalid of [
  { pais: "mx" },
  { currency: "USD" },
  { amount: 0 },
  { paid: [] },
  { paid: [{ ...order.paid[0], slug: "asesoria" }] },
  { paid: [{ ...order.paid[0], pricePerUnit: 145000 }] },
  { choice: { ...friend, friend: false } },
  { choice: { ...friend, recipientEmailConfirm: "otra@example.com" } },
  {
    choice: {
      ...friend,
      recipientEmail: order.buyer.email,
      recipientEmailConfirm: order.buyer.email,
    },
  },
  { choice: { ...choice, slug: "datos", levelName: "Avanzado", price: 1 } },
  { choice: { ...choice, slug: "inexistente" } },
  { choice: { ...choice, levelName: "Avanzado" } },
])
  assert.ok(prepararRegalo2x1({ ...order, ...invalid }, now).error);
assert.ok(esPago2x1(JSON.stringify({ campaign: codigoFinAno2x1 })));
assert.ok(esPago2x1(JSON.stringify({ campaign: codigoNavidad2x1 })));
for (const other of [
  "MP",
  "{",
  null,
  JSON.stringify({ campaign: codigoFinAno2x1, refund: true }),
  JSON.stringify({ gift: true }),
])
  assert.equal(esPago2x1(other), false);
console.log("✓ Fin de Año 2×1 · precios, destinatarios, vigencia y medios de pago");
