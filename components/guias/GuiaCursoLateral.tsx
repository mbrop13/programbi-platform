import Image from "next/image";
import { CalendarDays, Clock, FileText, MessageCircle } from "lucide-react";
import { GuiaCursoLink } from "@/components/guias/GuiaCursoLink";
import { GuiaVisualBadge } from "@/components/guias/GuiaEditorialPrimitives";
import { GuiaWhatsAppCta } from "@/components/guias/GuiaWhatsAppCta";
import InicioVigente from "@/components/guias/InicioVigente";
import { ClaseGratisFechaTexto } from "@/components/marketing/ClaseGratisFechaTexto";
import { PRUEBA_SOCIAL } from "@/config/prueba-social";
import { getPais, ISO_CHILE } from "@/config/paises";
import { OPEN_COHORT_LABEL } from "@/lib/data/course-schedules";
import { fichaCurso } from "@/lib/guias/curso";
import { resolverCursoRelacionadoGuia } from "@/lib/guias/curso-relacionado";
import type { InicioGuia } from "@/lib/guias/inicio";
import { horarioLocal } from "@/lib/paises/horarios";
import { etiquetaDescuentoCurso, type PromocionAplicable } from "@/lib/paises/precios";

/**
 * Tarjeta fija del curso para el rail lateral derecho de la guía.
 * Gate PDF: nunca muestra montos directos. Solo el porcentaje de descuento
 * vigente cuando el país y el curso lo tienen publicado.
 */
export default function GuiaCursoLateral({
  iso,
  course,
  inicio,
  promotions,
  guiaSlug,
  guiaTitulo,
  sticky = true,
}: {
  iso: string;
  course: string;
  /** Próxima cohorte real del curso, fijada al construir el sitio. */
  inicio: InicioGuia | null;
  promotions?: readonly PromocionAplicable[];
  guiaSlug?: string;
  guiaTitulo?: string;
  sticky?: boolean;
}) {
  const resuelto = resolverCursoRelacionadoGuia({
    courseSlug: course,
    slug: guiaSlug,
    title: guiaTitulo,
    pais: iso,
  });
  const ficha = fichaCurso(resuelto.slug);
  const horario = horarioLocal(resuelto.country);
  const lugar = resuelto.country === ISO_CHILE ? "Chile" : getPais(resuelto.country).nombre;
  const horaLocal = `de ${horario.inicio} a ${horario.fin}, hora de ${lugar}`;
  const rutaCurso = resuelto.href;
  const resolvedGuideSlug = guiaSlug || resuelto.slug;
  const resolvedGuideTitle = guiaTitulo || resolvedGuideSlug;
  const rutaGuia = guiaSlug
    ? resuelto.country === ISO_CHILE
      ? `/guias/${guiaSlug}`
      : `/${resuelto.country}/guias/${guiaSlug}`
    : rutaCurso;
  const etiquetaDescuento = etiquetaDescuentoCurso(resuelto.country, resuelto.slug, promotions);
  const esVsExcel = guiaSlug === "power-bi-vs-excel";
  const waText = esVsExcel
    ? "Hola, vengo de la guía Power BI vs Excel y quiero la clase gratis del curso de Power BI [power-bi-vs-excel]"
    : resuelto.buildWhatsAppText(resolvedGuideTitle, resolvedGuideSlug, "guia");

  return (
    <aside
      data-testid="guia-curso-lateral"
      aria-label={`Curso en vivo de ${resuelto.nombre}`}
      className={`overflow-hidden rounded-2xl border border-[var(--g-border-strong)] bg-[var(--g-surface)] p-4 shadow-[var(--g-card-shadow)] sm:p-5 ${
        sticky
          ? "sticky top-[var(--sticky-below-nav,6rem)] transition-[top] duration-300 ease-out motion-reduce:transition-none"
          : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <Image
          src={ficha.imagen}
          alt={`Curso en vivo de ${resuelto.nombre} en ProgramBI`}
          width={160}
          height={100}
          sizes="80px"
          className="h-12 w-20 shrink-0 rounded-lg border border-[var(--g-border)] object-cover"
        />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--g-subtle)]">
            Curso en vivo por Zoom
          </p>
          <p className="mt-0.5 text-base font-bold leading-snug tracking-tight text-[var(--g-ink)]">
            {resuelto.nombre}
          </p>
        </div>
      </div>

      <h3 className="mt-3 text-sm font-bold leading-snug text-[var(--g-ink)]">
        ¿Te gustaría dominar esto en vivo y mucho más?
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--g-muted)]">
        {resuelto.descripcionCorta}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <GuiaVisualBadge tone="accent">Clase gratis</GuiaVisualBadge>
        {resuelto.cuotasTexto ? (
          <GuiaVisualBadge tone="neutral">{resuelto.cuotasTexto}</GuiaVisualBadge>
        ) : null}
        {etiquetaDescuento ? (
          <GuiaVisualBadge tone="neutral" className="tabular-nums">
            {etiquetaDescuento}
          </GuiaVisualBadge>
        ) : null}
      </div>

      <ul className="mt-3 grid grid-cols-1 gap-x-3 gap-y-2 border-t border-[var(--g-border)] pt-3 text-xs leading-snug text-[var(--g-muted)] sm:grid-cols-2">
        <li className="flex items-start gap-1.5">
          <CalendarDays size={13} className="mt-px shrink-0 text-[var(--g-ink)]" aria-hidden />
          <span className="font-semibold text-[var(--g-ink)]">
            <InicioVigente inicio={inicio} prefijo="Inicio: " alterno={OPEN_COHORT_LABEL} />
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <Clock size={13} className="mt-px shrink-0 text-[var(--g-ink)]" aria-hidden />
          <span className="tabular-nums">{horaLocal}</span>
        </li>
      </ul>

      <div className="mt-3.5 flex flex-col gap-2">
        <GuiaCursoLink
          href={rutaCurso}
          guiaSlug={resolvedGuideSlug}
          courseSlug={resuelto.slug}
          ctaLocation="guia_lateral"
          pais={resuelto.country}
          placement="sidebar_desktop"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--g-accent)] px-4 text-xs font-semibold text-[var(--g-accent-ink)] no-underline transition-opacity hover:opacity-95"
        >
          <FileText size={14} aria-hidden /> Temario y precios
        </GuiaCursoLink>
        <GuiaWhatsAppCta
          page={rutaGuia}
          course={resuelto.nombre}
          courseSlug={resuelto.slug}
          guideSlug={resolvedGuideSlug}
          country={resuelto.country}
          ctaPosition="guia_lateral"
          placement="sidebar_desktop"
          customText={waText}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-wash)] px-3 text-center text-xs font-semibold text-[var(--g-ink)] no-underline transition-colors hover:border-[var(--g-ink)]"
        >
          <MessageCircle size={14} aria-hidden />
          WhatsApp
        </GuiaWhatsAppCta>
        <p className="text-center text-xs text-[var(--g-muted)]">{PRUEBA_SOCIAL.leyendaCorta}</p>
        <ClaseGratisFechaTexto
          curso={resuelto.slug}
          nombreCurso={resuelto.nombre}
          pais={resuelto.country}
          className="text-center text-xs font-medium text-[var(--g-accent)]"
        />
      </div>
    </aside>
  );
}
