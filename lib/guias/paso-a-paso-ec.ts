import { guia as decimoCuartoSueldoEc } from "@/content/guias/paso-a-paso-ec/decimo-cuarto-sueldo-excel";
import { guia as rolDePagosEc } from "@/content/guias/paso-a-paso-ec/rol-de-pagos-excel";
import { guia as utilidadesEc } from "@/content/guias/paso-a-paso-ec/utilidades-excel";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

export const GUIAS_PASO_A_PASO_EC: GuiaPasoAPaso[] = [
  decimoCuartoSueldoEc,
  rolDePagosEc,
  utilidadesEc,
];

const POR_SLUG_EC = new Map(GUIAS_PASO_A_PASO_EC.map((g) => [g.slug, g]));

export function guiaPasoAPasoEcPorSlug(slug: string): GuiaPasoAPaso | undefined {
  return POR_SLUG_EC.get(slug);
}
