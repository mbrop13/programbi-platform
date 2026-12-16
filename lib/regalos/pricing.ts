import { aplicarPorcentajeDescuento } from "@/lib/paises/precios";

export interface CalculoPrecioRegaloInput {
  /** Precio base del curso (tras override si existe), antes de promociones. */
  basePrice: number;
  /** Precio tras aplicar la promoción vigente del catálogo/admin. */
  promoPrice: number;
  /** Si la campaña de regalos está activa en el momento de la compra. */
  campanaActiva: boolean;
  /** Porcentaje de descuento de la campaña de regalos (por defecto 10). */
  descuentoRegaloPct: number;
  /** Si el descuento de regalo se suma a la promoción vigente o compite (gana el mayor descuento). */
  permitirAcumular: boolean;
  /** Decimales de la moneda (0 para CLP, COP, ARS; 2 para USD, PEN). */
  decimales?: number;
}

export interface CalculoPrecioRegaloResult {
  finalPrice: number;
  basePrice: number;
  promoPrice: number;
  appliedGiftDiscountPct: number;
  usedGiftDiscount: boolean;
  savingsVsPromo: number;
}

/**
 * Calcula el precio final de un curso comprado como regalo.
 *
 * - Si la campaña está inactiva o `descuentoRegaloPct <= 0`, conserva `promoPrice`.
 * - Si `permitirAcumular === true`, aplica `descuentoRegaloPct` sobre `promoPrice`.
 * - Si `permitirAcumular === false` (defecto), compara `promoPrice` contra
 *   `basePrice * (1 - descuentoRegaloPct / 100)` y elige el menor precio (mayor descuento).
 */
export function calcularPrecioRegalo(input: CalculoPrecioRegaloInput): CalculoPrecioRegaloResult {
  const decimales = input.decimales ?? 0;
  const basePrice = Math.max(0, input.basePrice);
  const promoPrice = Math.max(0, Math.min(basePrice || input.promoPrice, input.promoPrice));

  if (!input.campanaActiva || input.descuentoRegaloPct <= 0 || basePrice <= 0) {
    return {
      finalPrice: promoPrice,
      basePrice,
      promoPrice,
      appliedGiftDiscountPct: 0,
      usedGiftDiscount: false,
      savingsVsPromo: 0,
    };
  }

  if (input.permitirAcumular) {
    const stacked = aplicarPorcentajeDescuento(promoPrice, input.descuentoRegaloPct, decimales);
    const finalPrice = Math.max(1 / 10 ** decimales, stacked);
    return {
      finalPrice,
      basePrice,
      promoPrice,
      appliedGiftDiscountPct: input.descuentoRegaloPct,
      usedGiftDiscount: finalPrice < promoPrice,
      savingsVsPromo: Math.max(0, promoPrice - finalPrice),
    };
  }

  const giftOnlyPrice = aplicarPorcentajeDescuento(basePrice, input.descuentoRegaloPct, decimales);
  if (giftOnlyPrice < promoPrice) {
    return {
      finalPrice: giftOnlyPrice,
      basePrice,
      promoPrice,
      appliedGiftDiscountPct: input.descuentoRegaloPct,
      usedGiftDiscount: true,
      savingsVsPromo: Math.max(0, promoPrice - giftOnlyPrice),
    };
  }

  return {
    finalPrice: promoPrice,
    basePrice,
    promoPrice,
    appliedGiftDiscountPct: 0,
    usedGiftDiscount: false,
    savingsVsPromo: 0,
  };
}

/**
 * Calcula el porcentaje de descuento total visible cuando se combina un descuento
 * vigente en el curso con el descuento de campaña de regalo.
 */
export function calcularDescuentoTotalRegalo(params: {
  existingDiscountPct: number;
  giftDiscountPct: number;
  permitirAcumular: boolean;
}): number {
  const existing = Math.max(0, Math.min(100, params.existingDiscountPct));
  const gift = Math.max(0, Math.min(100, params.giftDiscountPct));
  if (gift <= 0) return Math.round(existing);
  if (!params.permitirAcumular) return Math.round(Math.max(existing, gift));
  const combined = 1 - (1 - existing / 100) * (1 - gift / 100);
  return Math.round(combined * 100);
}
