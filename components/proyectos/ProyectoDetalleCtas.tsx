"use client";

import Link from "next/link";
import {
  ArrowRight,
  Code2,
  ExternalLink,
  FileText,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { textoCuotas } from "@/config/cuotas";
import { trackEvent } from "@/lib/analytics/marketing";
import type { ProyectoPortafolio } from "@/lib/proyectos/egresados";

export function ProyectoEnlacesExternos({
  proyecto,
}: {
  proyecto: ProyectoPortafolio;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {proyecto.repoUrl ? (
        <a
          href={proyecto.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("click_proyecto_enlace", {
              slug: proyecto.slug,
              destino: "github",
            })
          }
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90"
        >
          <Code2 className="size-4" aria-hidden="true" />
          Ver en GitHub
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}

      {proyecto.colabUrl ? (
        <a
          href={proyecto.colabUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("click_proyecto_enlace", {
              slug: proyecto.slug,
              destino: "colab",
            })
          }
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-paper px-4 text-sm font-semibold text-ink no-underline hover:border-ink/40"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Abrir en Colab
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}

      {proyecto.dashboardUrl ? (
        <a
          href={proyecto.dashboardUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("click_proyecto_enlace", {
              slug: proyecto.slug,
              destino: "dashboard",
            })
          }
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-paper px-4 text-sm font-semibold text-ink no-underline hover:border-ink/40"
        >
          Ver dashboard
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}

      {proyecto.enlaceCatalogo ? (
        <Link
          href={proyecto.enlaceCatalogo.href}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-line bg-paper px-4 text-sm font-semibold text-ink no-underline hover:border-ink/40"
        >
          {proyecto.enlaceCatalogo.label}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      ) : null}

      {proyecto.autorLinkedin ? (
        <a
          href={proyecto.autorLinkedin}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("click_proyecto_linkedin", {
              slug: proyecto.slug,
            })
          }
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-line bg-paper px-4 text-sm font-medium text-ink no-underline hover:border-ink/40"
        >
          LinkedIn del autor
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

export function ProyectoCtaCurso({
  proyecto,
}: {
  proyecto: ProyectoPortafolio;
}) {
  const cuotas = textoCuotas("cl");
  const pagePath = `/proyectos/${proyecto.slug}`;

  return (
    <section className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Aprende a construirlo
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
            ¿Quieres construir un proyecto así?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mute">
            Revisa el <strong>temario y precios</strong> de {proyecto.cursoRelacionado.nombre}.
            Incluye <strong>clase gratis</strong>
            {cuotas ? (
              <>
                {" "}
                y pago en <strong>{cuotas}</strong>
              </>
            ) : null}
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={proyecto.cursoRelacionado.href}
            onClick={() =>
              trackEvent("click_cta_proyectos", {
                slug: proyecto.slug,
                destino: proyecto.cursoRelacionado.href,
                tipo: "temario_curso",
              })
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-paper no-underline transition-opacity hover:opacity-90"
          >
            <FileText className="size-4" aria-hidden="true" />
            Ver temario y precios
          </Link>
          <WhatsAppCta
            page={pagePath}
            intent="curso"
            course={proyecto.cursoRelacionado.nombre}
            courseSlug={proyecto.cursoRelacionado.slug}
            ctaPosition="proyecto_detalle"
            customText={`Hola, vi el proyecto "${proyecto.titulo}" y quiero la clase gratis de ${proyecto.cursoRelacionado.nombre} [proyectos/${proyecto.slug}]`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-ink no-underline hover:border-ink/40"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Pedir clase gratis
          </WhatsAppCta>
        </div>
      </div>
    </section>
  );
}
