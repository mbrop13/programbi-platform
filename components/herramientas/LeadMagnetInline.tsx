"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics/marketing";
import { captureAndReadAttribution } from "@/lib/utm";

interface LeadMagnetInlineProps {
  recurso: string;
  pagePath: string;
  titulo: string;
  descripcion: string;
  botonLabel?: string;
  mensajeExito?: string;
  pais?: string;
}

export function LeadMagnetInline({
  recurso,
  pagePath,
  titulo,
  descripcion,
  botonLabel = "Recibir gratis",
  mensajeExito = "Listo. Registramos tu correo y te enviaremos el material.",
  pais = "cl",
}: LeadMagnetInlineProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [estado, setEstado] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const mountedAt = useRef<number>(0);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const limpio = email.trim().toLowerCase();
    if (!limpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      setEstado("error");
      setErrorMsg("Ingresa un correo electrónico válido.");
      return;
    }

    setEstado("loading");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/leads-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: limpio,
          pais,
          recurso,
          ...captureAndReadAttribution(),
          _website: website,
          _t: mountedAt.current,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setEstado("error");
        setErrorMsg(data.error || "No pudimos registrar tu correo. Intenta de nuevo.");
        return;
      }
      setEstado("ok");
      trackEvent("generate_lead", {
        recurso,
        page_path: pagePath,
        form_name: recurso,
        lead_type: "lead_magnet",
      });
    } catch {
      setEstado("error");
      setErrorMsg("Error de conexión. Intenta nuevamente en unos segundos.");
    }
  }

  return (
    <aside
      aria-label={titulo}
      className="rounded-xl border border-line bg-paper p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-xs font-medium text-faint">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Opcional · Sin bloqueo de descargas</span>
          </div>
          <h3 className="mt-1.5 text-base font-semibold tracking-tight text-ink">
            {titulo}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-mute">{descripcion}</p>
        </div>

        {estado === "ok" ? (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{mensajeExito}</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:min-w-[380px]"
            noValidate
          >
            <input
              type="text"
              name="_website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <label htmlFor={`lead-email-${recurso}`} className="sr-only">
              Correo electrónico
            </label>
            <Input
              id={`lead-email-${recurso}`}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="h-10 flex-1 rounded-lg border-line-strong bg-canvas text-sm text-ink placeholder:text-faint"
              disabled={estado === "loading"}
            />
            <Button
              type="submit"
              disabled={estado === "loading"}
              className="h-10 shrink-0 rounded-lg px-4 text-sm font-semibold"
            >
              {estado === "loading" ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                  Enviando
                </>
              ) : (
                botonLabel
              )}
            </Button>
          </form>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
        <span>
          Sin spam. Revisa nuestra{" "}
          <Link href="/privacidad" className="underline underline-offset-2 hover:text-ink">
            política de privacidad
          </Link>
          .
        </span>
        {estado === "error" && errorMsg ? (
          <span role="alert" aria-live="polite" className="font-medium text-danger">
            {errorMsg}
          </span>
        ) : null}
      </div>
    </aside>
  );
}
