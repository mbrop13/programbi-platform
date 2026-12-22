// Limpieza de texto de formularios anónimos antes de usarlo en un correo.

/**
 * Nombre visible de un destinatario: sin saltos de línea ni caracteres de control.
 * Debe pasarse a nodemailer como `{ name, address }`, nunca concatenado.
 */
export function cleanDisplayName(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();
}

/**
 * Quita enlaces del texto que se envía a una dirección elegida por quien llena
 * el formulario. Nombres y empresas normales ("Pérez & Cía.", "Despegar.com")
 * quedan igual.
 */
export function stripLinks(value: string): string {
  return value
    .replace(/(?:https?:\/\/|www\.)\S*/gi, "")
    .replace(/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}\/\S*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
