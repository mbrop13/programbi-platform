"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Link2, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { courses } from "@/lib/data/courses";
import {
  buildLinkedinTemplate,
  buildWhatsappEnterpriseTemplate,
  buildWhatsappFriendTemplate,
} from "@/lib/referrals/copy";
import {
  linkedinShareHref,
  referralShortUrl,
  whatsappShareHref,
} from "@/lib/referrals/format";

type DestinationMode = "cursos" | "curso" | "empresas";

const COURSE_OPTIONS = courses
  .filter((c) => c.slug !== "asesoria")
  .map((c) => ({ slug: c.slug, title: c.title }));

export function LinkStudio({ code }: { code: string }) {
  const [mode, setMode] = useState<DestinationMode>("cursos");
  const [selectedSlug, setSelectedSlug] = useState(
    COURSE_OPTIONS.find((c) => c.slug === "power-bi")?.slug || COURSE_OPTIONS[0]?.slug || "power-bi"
  );
  const [directCheckout, setDirectCheckout] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const destinationPath = useMemo(() => {
    if (mode === "empresas") return "/empresas";
    if (mode === "curso") {
      return directCheckout ? `/pago?curso=${selectedSlug}` : `/cursos/${selectedSlug}`;
    }
    return "/cursos";
  }, [mode, selectedSlug, directCheckout]);

  const link = useMemo(
    () => referralShortUrl(code, destinationPath),
    [code, destinationPath]
  );

  const whatsappText = useMemo(() => {
    if (mode === "empresas") {
      return buildWhatsappEnterpriseTemplate(link).replace("[Nombre]", "");
    }
    return buildWhatsappFriendTemplate(link).replace("[Nombre]", "");
  }, [mode, link]);

  const linkedinUrl = useMemo(() => {
    void buildLinkedinTemplate;
    return linkedinShareHref(link);
  }, [link]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      toast.success("Link copiado");
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      window.prompt("Copia tu link", link);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success("Código copiado");
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      window.prompt("Copia tu código", code);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
            Tu link de referido
          </p>
          <p className="mt-1 max-w-xl text-sm text-mute">
            Quien entre no necesita registrarse. Si compra un curso online o cotiza para su empresa
            dentro de 90 días, tu 15% queda registrado solo.
          </p>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-wash"
        >
          <span className="font-mono tracking-wider">{code}</span>
          {copiedCode ? (
            <Check className="size-3.5 text-emerald-700" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5 text-mute" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Destino del link">
        {(
          [
            { id: "cursos", label: "Todos los cursos" },
            { id: "curso", label: "Un curso específico" },
            { id: "empresas", label: "Empresas" },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(tab.id)}
              className={`min-h-[40px] cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors ${
                active
                  ? "border-ink bg-ink text-canvas"
                  : "border-line bg-canvas text-mute hover:bg-wash hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === "curso" ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="ref-course-select">
            Elegir curso
          </label>
          <select
            id="ref-course-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="h-10 min-w-[220px] rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-ink"
          >
            {COURSE_OPTIONS.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-mute">
            <input
              type="checkbox"
              checked={directCheckout}
              onChange={(e) => setDirectCheckout(e.target.checked)}
              className="size-4 rounded border-line accent-ink"
            />
            Enviar directo al checkout (/pago)
          </label>
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-canvas px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 break-all font-mono text-sm text-ink">{link}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90"
        >
          {copiedLink ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
          {copiedLink ? "Link copiado" : "Copiar link"}
        </button>

        <a
          href={whatsappShareHref(whatsappText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 text-sm font-semibold text-emerald-900 no-underline transition-colors hover:bg-emerald-100"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Compartir por WhatsApp
        </a>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash"
        >
          <Share2 className="size-4" aria-hidden="true" />
          LinkedIn
        </a>
      </div>
    </section>
  );
}
