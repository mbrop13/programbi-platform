import assert from "node:assert/strict";
import { navidad2x1Activa } from "@/lib/campanas/navidad-2x1";
import { finAno2x1Activa } from "@/lib/campanas/fin-ano-2x1";
import {
  CAMPANA_REGALOS_CONFIG,
  campanaRegalosActiva,
  localSantiagoToUtcMs,
  mensajeUltimoMinutoActivo,
} from "@/lib/campanas/regalos-navidad";
import { calcularDescuentoTotalRegalo, calcularPrecioRegalo } from "@/lib/regalos/pricing";

// El cierre manual prevalece incluso si el dispositivo sigue dentro de la ventana original.
assert.equal(campanaRegalosActiva(localSantiagoToUtcMs("2026-12-15T23:59:59")), false);
assert.equal(campanaRegalosActiva(localSantiagoToUtcMs("2026-12-16T00:00:00")), false);
assert.equal(campanaRegalosActiva(localSantiagoToUtcMs("2026-12-31T23:59:59")), false);
assert.equal(campanaRegalosActiva(localSantiagoToUtcMs("2027-01-01T00:00:00")), false);

// El 2×1 cierra a medianoche en Chile, independientemente del descuento habitual.
assert.equal(navidad2x1Activa(Date.parse("2026-12-24T02:59:59.999Z")), false);
assert.equal(navidad2x1Activa(Date.parse("2026-12-24T03:00:00Z")), true);
assert.equal(navidad2x1Activa(Date.parse("2026-12-26T02:59:59.999Z")), true);
assert.equal(navidad2x1Activa(Date.parse("2026-12-26T03:00:00Z")), false);
assert.equal(finAno2x1Activa(Date.parse("2026-12-26T02:59:59.999Z")), false);
assert.equal(finAno2x1Activa(Date.parse("2026-12-26T03:00:00Z")), true);
assert.equal(finAno2x1Activa(Date.parse("2027-01-01T02:59:59.999Z")), true);
assert.equal(finAno2x1Activa(Date.parse("2027-01-01T03:00:00Z")), false);
const postNavidad = campanaRegalosActiva(Date.parse("2026-12-26T03:00:00Z"));
assert.equal(postNavidad, false);
const precioNormal = calcularPrecioRegalo({
  basePrice: 200000,
  promoPrice: 150000,
  campanaActiva: postNavidad,
  descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
  permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
});
assert.equal(precioNormal.finalPrice, 150000);
assert.equal(precioNormal.usedGiftDiscount, false);

// 2. Mensaje de último minuto (22 a 24 dic America/Santiago)
assert.equal(mensajeUltimoMinutoActivo(localSantiagoToUtcMs("2026-12-21T23:59:59")), false);
assert.equal(mensajeUltimoMinutoActivo(localSantiagoToUtcMs("2026-12-22T10:00:00")), false);
assert.equal(mensajeUltimoMinutoActivo(localSantiagoToUtcMs("2026-12-24T23:59:00")), false);
assert.equal(mensajeUltimoMinutoActivo(localSantiagoToUtcMs("2026-12-25T00:00:00")), false);

// 3. Sin acumulación: gana el mayor descuento
const sinPromo = calcularPrecioRegalo({
  basePrice: 200000,
  promoPrice: 200000,
  campanaActiva: true,
  descuentoRegaloPct: 10,
  permitirAcumular: false,
  decimales: 0,
});
assert.equal(sinPromo.finalPrice, 180000);
assert.equal(sinPromo.usedGiftDiscount, true);

const conPromoMayor = calcularPrecioRegalo({
  basePrice: 200000,
  promoPrice: 150000, // 25 % promo vigente
  campanaActiva: true,
  descuentoRegaloPct: 10,
  permitirAcumular: false,
  decimales: 0,
});
assert.equal(conPromoMayor.finalPrice, 150000);
assert.equal(conPromoMayor.usedGiftDiscount, false);

// 4. Con acumulación: 10 % adicional sobre el precio promocionado
const conAcumular = calcularPrecioRegalo({
  basePrice: 200000,
  promoPrice: 150000,
  campanaActiva: true,
  descuentoRegaloPct: 10,
  permitirAcumular: true,
  decimales: 0,
});
assert.equal(conAcumular.finalPrice, 135000);
assert.equal(conAcumular.usedGiftDiscount, true);

// 5. Campaña apagada
const inactiva = calcularPrecioRegalo({
  basePrice: 200000,
  promoPrice: 200000,
  campanaActiva: false,
  descuentoRegaloPct: 10,
  permitirAcumular: false,
  decimales: 0,
});
assert.equal(inactiva.finalPrice, 200000);

// 6. Descuento total combinado si se habilita la acumulación
assert.equal(CAMPANA_REGALOS_CONFIG.permitirAcumular, true);
assert.equal(
  calcularDescuentoTotalRegalo({
    existingDiscountPct: 0,
    giftDiscountPct: 10,
    permitirAcumular: true,
  }),
  10
);
assert.equal(
  calcularDescuentoTotalRegalo({
    existingDiscountPct: 32,
    giftDiscountPct: 10,
    permitirAcumular: true,
  }),
  39
);
assert.equal(
  calcularDescuentoTotalRegalo({
    existingDiscountPct: 32,
    giftDiscountPct: 10,
    permitirAcumular: false,
  }),
  32
);

console.log("✔ pricing.test.ts");
