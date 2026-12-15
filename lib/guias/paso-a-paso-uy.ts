import { guia as salarioVacacionalUy } from "@/content/guias/paso-a-paso-uy/salario-vacacional-excel-uruguay";
import { guia as liquidacionSueldoUy } from "@/content/guias/paso-a-paso-uy/liquidacion-de-sueldo-excel-uruguay";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

export const GUIAS_PASO_A_PASO_UY: GuiaPasoAPaso[] = [
  salarioVacacionalUy,
  liquidacionSueldoUy,
];

const POR_SLUG_UY = new Map(GUIAS_PASO_A_PASO_UY.map((g) => [g.slug, g]));

export function guiaPasoAPasoUyPorSlug(slug: string): GuiaPasoAPaso | undefined {
  return POR_SLUG_UY.get(slug);
}
