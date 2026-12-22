/**
 * Comprueba que un pago devuelto por la API de Mercado Pago corresponde a una
 * orden concreta. Sin esto, cualquier pago aprobado serviría para cualquier orden.
 */
export function pagoCorrespondeAOrden(
  mpPayment: any,
  orderId: string,
  record: { amount?: unknown; payment_method?: unknown }
): boolean {
  if (!mpPayment || !orderId) return false;
  if (
    mpPayment.external_reference !== orderId &&
    mpPayment.metadata?.commerce_order !== orderId
  ) {
    return false;
  }

  // Las órdenes nuevas guardan la moneda cobrada junto al carrito. Las antiguas
  // que no la traen se validan solo por la referencia.
  let currency: unknown;
  try {
    if (typeof record.payment_method === "string" && record.payment_method.startsWith("{")) {
      currency = JSON.parse(record.payment_method).currency;
    }
  } catch {
    /* registro antiguo */
  }
  if (typeof currency !== "string" || !currency) return true;

  const expected = Number(record.amount);
  const paid = Number(mpPayment.transaction_amount);
  if (mpPayment.currency_id && mpPayment.currency_id !== currency) return false;
  if (!Number.isFinite(expected) || !Number.isFinite(paid)) return true;
  // Margen de 1 unidad por redondeos de la moneda.
  return paid >= expected - 1;
}
