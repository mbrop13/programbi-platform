import { guia as calcularAguinaldoExcel } from "@/content/guias/paso-a-paso-ar/calcular-aguinaldo-excel";
import { guia as reciboDeSueldoExcel } from "@/content/guias/paso-a-paso-ar/recibo-de-sueldo-excel-argentina";
import { guia as sueldoAnalistaAr } from "@/content/guias/paso-a-paso-ar/cuanto-gana-un-analista-de-datos-argentina";
import { guia as vacacionesAr } from "@/content/guias/paso-a-paso-ar/calcular-vacaciones-excel-argentina";
import { guia as aumentoAlquilerAr } from "@/content/guias/paso-a-paso-ar/aumento-alquiler-ipc-excel";
import { guia as mejoresCursosPowerBiAr } from "@/content/guias/paso-a-paso-ar/mejores-cursos-power-bi-argentina-2027";
import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

export const GUIAS_PASO_A_PASO_AR: GuiaPasoAPaso[] = [
  calcularAguinaldoExcel,
  reciboDeSueldoExcel,
  sueldoAnalistaAr,
  vacacionesAr,
  aumentoAlquilerAr,
  mejoresCursosPowerBiAr,
];

const POR_SLUG_AR = new Map(GUIAS_PASO_A_PASO_AR.map((g) => [g.slug, g]));

export function guiaPasoAPasoArPorSlug(slug: string): GuiaPasoAPaso | undefined {
  return POR_SLUG_AR.get(slug);
}
