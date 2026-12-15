"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackB2bCtaClick } from "@/lib/analytics/marketing";

export const CURSOS_CON_BLOQUE_EMPRESAS = new Set(["excel", "copilot", "power-bi"]);

export function mostrarBloqueEmpresasEnGuia(courseSlug: string): boolean {
  return CURSOS_CON_BLOQUE_EMPRESAS.has(courseSlug);
}

interface Props {
  courseSlug: string;
  rutaGuia: string;
  pais: string;
}

export default function GuiaBloqueEmpresas({ courseSlug, rutaGuia, pais }: Props) {
  if (!mostrarBloqueEmpresasEnGuia(courseSlug)) return null;

  return (
    <aside
      aria-label="Capacitación cerrada para empresas"
      className="mt-12 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)] sm:flex-row sm:items-center sm:p-6"
    >
      <p className="text-base font-bold tracking-[-0.015em] text-[var(--g-ink)]">
        ¿Capacitas a tu equipo? Cotiza un curso cerrado
      </p>
      <Link
        href={`/empresas?curso=${courseSlug}#contacto`}
        onClick={() =>
          trackB2bCtaClick({
            source_page: rutaGuia,
            course_interest: courseSlug,
            page_country: pais,
          })
        }
        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--g-border-strong)] bg-[var(--g-bg)] px-5 text-sm font-semibold text-[var(--g-ink)] no-underline transition-colors hover:border-[var(--g-ink)]"
      >
        Cotizar para mi equipo
        <ArrowRight size={15} aria-hidden />
      </Link>
    </aside>
  );
}
