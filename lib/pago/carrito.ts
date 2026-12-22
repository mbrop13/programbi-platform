/** Validación de lo que el cliente envía al crear una orden. */

const MAX_LINEAS = 100;
const MAX_CANTIDAD = 100;

/**
 * Devuelve las líneas con la cantidad normalizada, o `null` si alguna no es un
 * entero entre 1 y 100. Sin cantidad (o 0) vale 1, como siempre. El mismo curso
 * puede repetirse (distintos niveles).
 */
export function validarLineasCarrito(items: unknown): any[] | null {
  if (!Array.isArray(items) || items.length > MAX_LINEAS) return null;
  const lineas: any[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") return null;
    const linea = item as { quantity?: unknown; levelName?: unknown };
    const quantity = Number(linea.quantity || 1);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CANTIDAD) return null;
    if (linea.levelName && typeof linea.levelName !== "string") return null;
    lineas.push({ ...linea, quantity });
  }
  return lineas;
}

/**
 * Horarios de asesoría: como máximo uno por hora de asesoría que se está
 * cobrando, con formato válido y sin repetidos. El resto se descarta.
 */
export function filtrarHorariosAsesoria(
  raw: unknown,
  items: Array<{ slug: string; quantity: number }>
): Array<{ date: string; time: string }> {
  if (!Array.isArray(raw)) return [];
  const horas = items
    .filter((item) => item.slug === "asesoria")
    .reduce((total, item) => total + item.quantity, 0);

  const vistos = new Set<string>();
  const slots: Array<{ date: string; time: string }> = [];
  for (const slot of raw) {
    if (slots.length >= horas) break;
    const date = (slot as { date?: unknown } | null)?.date;
    const time = (slot as { time?: unknown } | null)?.time;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (typeof time !== "string" || !/^\d{2}:\d{2}$/.test(time)) continue;
    const key = `${date} ${time}`;
    if (vistos.has(key)) continue;
    vistos.add(key);
    slots.push({ date, time });
  }
  return slots;
}
