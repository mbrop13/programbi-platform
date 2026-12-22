export type FilaMapa = {
  slug: string;
  nombre: string;
  tasa: number;
  yoy: number | null;
  nota?: "a" | "b";
};

/** Rampa esmeralda del observatorio de empleo (igual a RAMPAS.empleo). */
export const colores = ["#bfe6d4", "#86cbae", "#44a581", "#0e7a55", "#07432f"];
export const colorDe = (tasa: number, min: number, max: number) =>
  colores[Math.min(colores.length - 1, Math.floor(((tasa - min) / (max - min || 1)) * colores.length))];
export const numero = (n: number) => n.toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
