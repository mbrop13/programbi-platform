"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics/marketing";
import { whatsappHref } from "@/lib/whatsapp";

export interface CursoCtaItem {
  slug: string;
  href: string;
  label: string;
  destacado?: boolean;
}

interface CtaContextualHerramientaProps {
  herramienta: string;
  pagePath: string;
  titulo: string;
  descripcion: string;
  cursos: readonly CursoCtaItem[];
  cursoWhatsapp?: string;
}

export function CtaContextualHerramienta({
  herramienta,
  pagePath,
  titulo,
  descripcion,
  cursos,
  cursoWhatsapp = "Power BI",
}: CtaContextualHerramientaProps) {
  const waUrl = whatsappHref({
    page: pagePath,
    intent: "curso",
    course: cursoWhatsapp,
    country: "cl",
    customText: `Hola, vengo de ${pagePath} y quiero pedir información de la clase gratis de ${cursoWhatsapp}.`,
  });

  return (
    <section
      aria-label={titulo}
      className="rounded-xl border border-line bg-paper p-5 sm:p-7"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Formación en vivo · ProgramBI
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {titulo}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            {descripcion} Incluye <strong className="font-semibold text-ink">clase gratis</strong> y{" "}
            <strong className="font-semibold text-ink">3 cuotas sin interés</strong>.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:shrink-0">
          {cursos.map((curso) => (
            <Link
              key={curso.href}
              href={curso.href}
              onClick={() =>
                trackEvent("click_cta_herramienta", {
                  herramienta,
                  destino: curso.href,
                  tipo: "curso",
                })
              }
              className={
                curso.destacado
                  ? "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-semibold text-white no-underline transition-opacity hover:opacity-90"
                  : "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-4 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash"
              }
            >
              <span>{curso.label}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ))}

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-wa-tracked="1"
            onClick={() =>
              trackEvent("click_cta_herramienta", {
                herramienta,
                destino: "whatsapp_clase_gratis",
                tipo: "whatsapp",
              })
            }
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-paper px-4 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Pedir clase gratis</span>
          </a>
        </div>
      </div>
    </section>
  );
}
