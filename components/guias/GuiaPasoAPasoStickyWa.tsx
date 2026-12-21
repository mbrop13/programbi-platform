"use client";

import { useEffect, useState } from "react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import WhatsAppGlyph from "@/components/marketing/WhatsAppGlyph";
import { ArrowDownToLine } from "lucide-react";

import type { PaisGuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

export default function GuiaPasoAPasoStickyWa({
  slug,
  h1,
  cursoSlug,
  cursoNombre,
  modo,
  descarga,
  pais = "cl",
}: {
  slug: string;
  h1: string;
  cursoSlug: string;
  cursoNombre: string;
  descarga: string;
  modo?: "plantilla" | "lectura";
  pais?: PaisGuiaPasoAPaso;
}) {
  const [cerrada, setCerrada] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [accionVisible, setAccionVisible] = useState(Boolean(modo));
  const conDescarga = modo === "plantilla";

  useEffect(() => {
    if (!modo || cerrada || typeof IntersectionObserver === "undefined") return;
    // Evita tapar o duplicar el acceso de la portada, la calculadora y el formulario.
    const acciones = document.querySelectorAll(
      '[data-portada-guia], #calculadora a[href="#descarga-plantilla"], #descarga-plantilla'
    );
    const visibles = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibles.add(entry.target);
        else visibles.delete(entry.target);
      }
      setAccionVisible(visibles.size > 0);
    }, { rootMargin: "-72px 0px 0px" });
    acciones.forEach((accion) => observer.observe(accion));
    return () => observer.disconnect();
  }, [modo, cerrada, slug]);

  useEffect(() => {
    if (cerrada || typeof IntersectionObserver === "undefined") return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [cerrada]);

  const visible = !cerrada && !footerVisible && !accionVisible;
  const waText = `Hola, vengo de la guía ${h1} y quiero la clase gratis del curso de ${cursoNombre} [${slug}]`;
  const pagePath = pais === "cl" ? `/guias/${slug}` : `/${pais}/guias/${slug}`;

  return (
    <div
      role="region"
      aria-label={conDescarga ? "Descarga y contacto" : "Clase gratis por WhatsApp"}
      // Mientras la barra está a la vista, la burbuja flotante se oculta (ver globals.css):
      // si no, la tapa y no deja tocar la «×».
      data-barra-wa-guia={!cerrada && !footerVisible ? "" : undefined}
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--g-border-strong)] bg-[var(--g-surface)] px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[var(--g-card-shadow)] transition-transform duration-200 ease-out motion-reduce:transition-none lg:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        {conDescarga && (
          <a
            href="#descarga-plantilla"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--g-ink)] px-2 text-sm font-semibold text-[var(--g-surface)] no-underline"
          >
            <ArrowDownToLine size={17} aria-hidden /> {descarga}
          </a>
        )}
        <WhatsAppCta
          page={pagePath}
          intent="curso"
          course={cursoNombre}
          courseSlug={cursoSlug}
          country={pais}
          ctaPosition="guia_paso_a_paso_sticky_mobile"
          customText={waText}
          className={conDescarga
            ? "inline-flex size-11 items-center justify-center border border-[var(--g-border)] bg-[var(--g-bg)] text-[var(--g-muted)] active:text-[var(--g-ink)]"
            : "inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center rounded-xl bg-[var(--g-ink)] px-4 text-sm font-semibold text-[var(--g-surface)] no-underline transition-opacity hover:opacity-90"}
        >
          {conDescarga && <WhatsAppGlyph className="size-6 fill-current" />}
          <span className={conDescarga ? "sr-only" : "truncate"}>Clase gratis por WhatsApp</span>
        </WhatsAppCta>
        <button
          type="button"
          onClick={() => setCerrada(true)}
          aria-label={conDescarga ? "Cerrar barra de descarga y contacto" : "Cerrar barra de clase gratis por WhatsApp"}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--g-border)] bg-[var(--g-bg)] text-sm font-medium text-[var(--g-muted)] transition-colors hover:bg-[var(--g-wash)] hover:text-[var(--g-ink)]"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  );
}
