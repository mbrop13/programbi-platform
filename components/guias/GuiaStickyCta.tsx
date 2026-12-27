"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MessageCircle, X } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { ISO_CHILE } from "@/config/paises";
import { trackClickCtaGuiaCurso } from "@/lib/analytics/marketing";
import { resolverCursoRelacionadoGuia } from "@/lib/guias/curso-relacionado";

/** Se cierra por sesión, para no perseguir al usuario por todo el sitio. */
const CLAVE_CIERRE = "programbi:guia-sticky:cerrado";
const emptySubscribe = () => () => {};

/**
 * Barra fija inferior discreta para móvil y tablet (< lg, donde no se ve la
 * sidebar derecha). Aparece al superar ~25% de scroll, se oculta al llegar al
 * footer y no provoca CLS (usa `fixed` + `transform`).
 */
export default function GuiaStickyCta({
  iso,
  course,
  guiaSlug,
  guiaTitulo,
}: {
  iso: string;
  course: string;
  guiaSlug?: string;
  guiaTitulo?: string;
}) {
  const [pasoUmbral, setPasoUmbral] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [cerradaEnVista, setCerradaEnVista] = useState(false);
  const frame = useRef<number | null>(null);

  const resuelto = resolverCursoRelacionadoGuia({
    courseSlug: course,
    slug: guiaSlug,
    title: guiaTitulo,
    pais: iso,
  });
  const resolvedGuideSlug = guiaSlug || resuelto.slug;
  const resolvedGuideTitle = guiaTitulo || resolvedGuideSlug;
  const clave = `${CLAVE_CIERRE}:${resuelto.slug}`;

  const cerradaEnSesion = useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        return window.sessionStorage.getItem(clave) === "1";
      } catch {
        /* sessionStorage puede estar bloqueado: la barra simplemente vuelve a salir. */
        return false;
      }
    },
    () => false,
  );
  const cerrada = cerradaEnVista || cerradaEnSesion;

  useEffect(() => {
    if (cerrada) return;

    const actualizar = () => {
      frame.current = null;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const threshold = Math.max(240, maxScroll * 0.25);
      setPasoUmbral(window.scrollY >= threshold);
    };
    const onScroll = () => {
      if (frame.current == null) frame.current = window.requestAnimationFrame(actualizar);
    };

    actualizar();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame.current != null) window.cancelAnimationFrame(frame.current);
    };
  }, [cerrada]);

  useEffect(() => {
    if (cerrada || typeof IntersectionObserver === "undefined") return;

    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -64px 0px",
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [cerrada]);

  const visible = !cerrada && pasoUmbral && !footerVisible;
  const rutaGuia = guiaSlug
    ? resuelto.country === ISO_CHILE
      ? `/guias/${guiaSlug}`
      : `/${resuelto.country}/guias/${guiaSlug}`
    : resuelto.href;
  const esVsExcel = guiaSlug === "power-bi-vs-excel";
  const waText = esVsExcel
    ? "Hola, vengo de la guía Power BI vs Excel y quiero la clase gratis del curso de Power BI [power-bi-vs-excel]"
    : resuelto.buildWhatsAppText(resolvedGuideTitle, resolvedGuideSlug, "guia");

  const cerrar = () => {
    setCerradaEnVista(true);
    try {
      window.sessionStorage.setItem(clave, "1");
    } catch {
      /* sin sessionStorage, el cierre vale solo para esta vista. */
    }
  };

  const trackClick = () => {
    trackClickCtaGuiaCurso({
      course_slug: resuelto.slug,
      guide_slug: resolvedGuideSlug,
      country: resuelto.country,
      placement: "sticky_mobile",
    });
  };

  return (
    <div
      role="region"
      aria-label={`Curso relacionado: ${resuelto.nombre}`}
      data-testid="guia-sticky-cta"
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--g-border-strong)] bg-[var(--g-surface)] px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[var(--g-card-shadow)] transition-transform duration-200 ease-out motion-reduce:transition-none lg:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <div className="min-w-0 flex-1 pr-1">
          <p className="truncate text-xs font-bold leading-tight text-[var(--g-ink)]">
            {resuelto.nombre}
          </p>
          <p className="truncate text-[11px] leading-tight text-[var(--g-muted)]">
            Clase gratis{resuelto.cuotasTexto ? ` · ${resuelto.cuotasTexto}` : ""}
          </p>
        </div>
        <Link
          href={resuelto.href}
          onClick={trackClick}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[var(--g-ink)] px-3.5 text-xs font-semibold text-[var(--g-surface)] no-underline transition-opacity hover:opacity-90"
        >
          Temario y precios
        </Link>
        <WhatsAppCta
          page={rutaGuia}
          intent="curso"
          course={resuelto.nombre}
          courseSlug={resuelto.slug}
          country={resuelto.country}
          ctaPosition="guia_sticky_mobile"
          customText={waText}
          onClick={trackClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--g-border-strong)] bg-[var(--g-bg)] text-[var(--g-ink)] no-underline transition-colors hover:bg-[var(--g-wash)]"
        >
          <MessageCircle size={17} aria-hidden />
          <span className="sr-only">Consultar por WhatsApp sobre {resuelto.nombre}</span>
        </WhatsAppCta>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar la barra del curso"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--g-muted)] transition-colors hover:bg-[var(--g-wash)] hover:text-[var(--g-ink)] motion-reduce:transition-none"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
