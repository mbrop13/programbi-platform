// Los controladores de pago aún llaman a esta firma. Conserva el payload y
// el resultado de Supabase sin consultar la solicitud ni reintentar escrituras.
export function insertAttributed<T extends object, R>(
  _request: unknown, row: T, insert: (payload: T) => R,
): R {
  return insert(row);
}
