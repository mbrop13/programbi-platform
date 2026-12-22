// Neutraliza la inyección de fórmulas al abrir un CSV en Excel o Sheets.

/** Teléfonos y números ("+56 9 1234 5678", "-5,5"): no ejecutan nada y se dejan intactos. */
const PLAIN_NUMBER = /^[+-][\d\s().,-]*$/;

/** Antepone un apóstrofo a los valores que la hoja de cálculo trataría como fórmula. */
export function neutralizeCsvFormula(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (!/^[=+\-@\t\r]/.test(s) || PLAIN_NUMBER.test(s)) return s;
  return `'${s}`;
}

/** Celda CSV segura: neutraliza fórmulas y entrecomilla solo cuando hace falta. */
export function csvCell(value: unknown): string {
  const s = neutralizeCsvFormula(value);
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
