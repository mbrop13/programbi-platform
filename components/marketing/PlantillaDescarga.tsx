"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, MessageCircle } from "lucide-react";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { getAntiBotFields, honeypotStyle } from "@/lib/antibot";
import {
  trackClickCtaGuiaCurso,
  trackFormStart,
  trackLeadSubmit,
  trackPlantillaDownload,
} from "@/lib/analytics/marketing";
import { resolverCursoRelacionadoGuia } from "@/lib/guias/curso-relacionado";
import {
  ARCHIVO_PLANTILLA_VENTAS,
  NOMBRE_PLANTILLA_VENTAS,
  RECURSO_PLANTILLA_VENTAS,
} from "@/lib/leads-magnet";
import { captureAndReadAttribution } from "@/lib/utm";

type Status = "idle" | "error" | "success";

export interface PlantillaDescargaProps {
  pais: string;
  location: string;
  label?: string;
  className?: string;
  recurso?: string;
  archivoUrl?: string;
  nombreArchivo?: string;
  titulo?: string;
  descripcion?: string;
  course?: string;
  courseSlug?: string;
  guideSlug?: string;
  guideTitle?: string;
  country?: string;
  page?: string;
  leadType?: "template" | "datos_lead";
  mostrarWhatsappAlternativo?: boolean;
  mostrarWhatsAppAlternativo?: boolean;
  mostrarOfertaPostDescarga?: boolean;
  whatsappLabel?: string;
  whatsappText?: string;
  whatsappTexto?: string;
}

export default function PlantillaDescarga({
  pais,
  location,
  label = "Descargar plantilla CSV",
  className,
  recurso = RECURSO_PLANTILLA_VENTAS,
  archivoUrl = ARCHIVO_PLANTILLA_VENTAS,
  nombreArchivo = NOMBRE_PLANTILLA_VENTAS,
  titulo,
  descripcion,
  course = "Excel",
  courseSlug,
  guideSlug,
  guideTitle,
  country,
  page,
  leadType = "template",
  mostrarWhatsappAlternativo = false,
  mostrarWhatsAppAlternativo = false,
  mostrarOfertaPostDescarga = true,
  whatsappLabel,
  whatsappText,
  whatsappTexto,
}: PlantillaDescargaProps) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const formLoadedAt = useRef<number>(0);
  const startedRef = useRef(false);
  const inputId = useId();
  const honeypotId = useId();

  useEffect(() => {
    formLoadedAt.current = Date.now();
  }, []);
  const resolvedCountry = country?.trim() || pais;
  const resolvedGuideSlug =
    guideSlug?.trim() || (location.startsWith("guia:") ? location.slice(5) : recurso);
  const resolvedGuideTitle = guideTitle?.trim() || nombreArchivo;
  const cursoRelacionado = resolverCursoRelacionadoGuia({
    courseSlug,
    slug: resolvedGuideSlug,
    title: guideTitle || course || nombreArchivo,
    pais: resolvedCountry,
  });

  const notifyFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    try {
      trackFormStart({
        form_name: "plantilla_descarga",
        lead_type: leadType,
        course_interest: cursoRelacionado.slug,
        page_country: resolvedCountry,
        resource: recurso,
      });
    } catch {
      // no-op
    }
  };
  const mostrarWa =
    mostrarWhatsappAlternativo ||
    mostrarWhatsAppAlternativo ||
    resolvedCountry === "pe" ||
    resolvedCountry === "co";
  const resolvedWaLabel =
    whatsappLabel ??
    (resolvedCountry === "co"
      ? "Pedir plantilla y asesoría por WhatsApp"
      : resolvedCountry === "pe"
        ? "Pedir por WhatsApp"
        : "Pedir plantilla por WhatsApp");
  const resolvedWaText =
    whatsappText ??
    whatsappTexto ??
    `Hola, quiero la plantilla ${nombreArchivo} y consultar por el curso de ${cursoRelacionado.nombre} [${recurso}]`;
  const postDownloadWaText = cursoRelacionado.buildWhatsAppText(
    resolvedGuideTitle,
    resolvedGuideSlug,
    "post_descarga",
  );
  const buttonClassName =
    className ||
    "inline-flex h-12 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-paper transition-opacity hover:opacity-90 disabled:opacity-60";

  const descargarArchivo = () => {
    const link = document.createElement("a");
    link.href = archivoUrl;
    link.download = nombreArchivo;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const trackPostDownloadCta = () => {
    trackClickCtaGuiaCurso({
      course_slug: cursoRelacionado.slug,
      guide_slug: resolvedGuideSlug,
      country: resolvedCountry,
      placement: "post_download",
    });
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const emailLimpio = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
      setStatus("error");
      setError("Escribe un email válido.");
      return;
    }

    setSending(true);
    setError("");
    setStatus("idle");

    try {
      const res = await fetch("/api/leads-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailLimpio,
          pais: resolvedCountry,
          recurso,
          ...captureAndReadAttribution(),
          ...getAntiBotFields(formLoadedAt.current || Date.now(), honeypot),
        }),
      });

      let data: { success?: boolean; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error("No pudimos registrar tu email. Intenta de nuevo.");
      }

      if (!res.ok || data.success !== true) {
        throw new Error(data.error || "No pudimos registrar tu email. Intenta de nuevo.");
      }

      setStatus("success");
      descargarArchivo();

      // Analítica best-effort: si falla, el email ya quedó guardado y la
      // descarga ya se inició; nunca debe convertir el éxito en un error.
      try {
        trackPlantillaDownload({
          recurso,
          pais: resolvedCountry,
          location,
        });
        trackLeadSubmit(leadType, location, cursoRelacionado.slug, {
          form_name: "plantilla_descarga",
          country: resolvedCountry,
          resource: recurso,
        });
      } catch {
        // no-op
      }
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Ocurrió un error. Intenta de nuevo.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      {titulo ? <p className="text-sm font-semibold text-ink">{titulo}</p> : null}
      {descripcion ? <p className="text-xs leading-relaxed text-mute">{descripcion}</p> : null}

      {status === "success" ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800"
            >
              <CheckCircle2 size={16} aria-hidden className="shrink-0 text-emerald-600" />
              Listo. La descarga comenzó.
            </p>
            <button
              type="button"
              onClick={descargarArchivo}
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full border border-[var(--g-border-strong,var(--line-strong))] bg-[var(--g-surface,var(--paper))] px-4 text-xs font-semibold text-[var(--g-ink,var(--ink))] transition-colors hover:bg-[var(--g-wash,var(--wash))]"
            >
              Descargar de nuevo
            </button>
          </div>

          {mostrarOfertaPostDescarga ? (
            <div
              data-testid="post-download-course-offer"
              className="rounded-2xl border border-[var(--g-border-strong,var(--line-strong))] bg-[var(--g-surface,var(--paper))] p-4 text-left sm:p-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--g-subtle,var(--faint))]">
                Siguiente paso · Curso en vivo por Zoom
              </p>
              <p className="mt-1 text-base font-bold leading-snug text-[var(--g-ink,var(--ink))]">
                ¿Quieres dominar {cursoRelacionado.nombre} en vivo?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--g-muted,var(--mute))]">
                {cursoRelacionado.descripcionCorta}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center rounded-full border border-[var(--g-border-strong,var(--line-strong))] bg-[var(--g-wash,var(--wash))] px-2.5 py-1 text-[11px] font-semibold text-[var(--g-ink,var(--ink))]">
                  Clase gratis
                </span>
                {cursoRelacionado.cuotasTexto ? (
                  <span className="inline-flex items-center rounded-full border border-[var(--g-border,var(--line))] bg-[var(--g-surface,var(--paper))] px-2.5 py-1 text-[11px] font-medium text-[var(--g-muted,var(--mute))]">
                    {cursoRelacionado.cuotasTexto}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={cursoRelacionado.href}
                  onClick={trackPostDownloadCta}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--g-ink,var(--ink))] px-4 text-xs font-semibold text-[var(--g-surface,var(--canvas))] no-underline transition-opacity hover:opacity-90"
                >
                  <FileText size={14} aria-hidden />
                  Temario y precios
                </Link>
                <WhatsAppCta
                  page={page ?? location}
                  intent="curso"
                  course={cursoRelacionado.nombre}
                  courseSlug={cursoRelacionado.slug}
                  country={resolvedCountry}
                  ctaPosition="post_download"
                  customText={postDownloadWaText}
                  onClick={trackPostDownloadCta}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--g-border-strong,var(--line-strong))] bg-[var(--g-bg,var(--paper))] px-4 text-xs font-semibold text-[var(--g-ink,var(--ink))] no-underline transition-colors hover:border-[var(--g-ink,var(--ink))]"
                >
                  <MessageCircle size={14} aria-hidden />
                  WhatsApp
                </WhatsAppCta>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <form
          onSubmit={onSubmit}
          className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
          noValidate
        >
          <label htmlFor={inputId} className="sr-only">
            Tu email
          </label>
          <input
            id={inputId}
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="tu@email.com"
            value={email}
            onFocus={notifyFormStart}
            onChange={(event) => {
              notifyFormStart();
              setEmail(event.target.value);
            }}
            className="h-12 min-w-0 rounded-full border border-line-strong bg-paper px-4 text-sm text-ink placeholder:text-faint sm:min-w-[15rem]"
          />
          <button type="submit" disabled={sending} className={buttonClassName}>
            {sending ? "Enviando…" : label}
          </button>
        </form>
      )}

      {mostrarWa && status !== "success" ? (
        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-mute">
          {resolvedCountry === "pe" ? (
            <span>¿Prefieres recibirla o resolver dudas por WhatsApp?</span>
          ) : null}
          <WhatsAppCta
            page={page ?? location}
            intent="curso"
            course={cursoRelacionado.nombre}
            courseSlug={cursoRelacionado.slug}
            country={resolvedCountry}
            ctaPosition={`${location}_whatsapp_alt`}
            customText={resolvedWaText}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--g-border-strong)] bg-[var(--g-bg)] px-4 text-xs font-semibold text-[var(--g-ink)] no-underline transition-colors hover:border-[var(--g-ink)]"
          >
            {resolvedWaLabel}
          </WhatsAppCta>
        </div>
      ) : null}

      {status === "error" ? (
        <p role="alert" className="text-xs text-mute">
          {error}
        </p>
      ) : null}

      <div style={honeypotStyle} aria-hidden="true">
        <label htmlFor={honeypotId}>Sitio web</label>
        <input
          id={honeypotId}
          name="_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>
    </div>
  );
}
