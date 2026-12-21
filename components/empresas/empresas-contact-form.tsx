"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/courses";
import { getAntiBotFields } from "@/lib/antibot";
import { trackLeadSubmit } from "@/lib/analytics/marketing";
import { readBrowserReferralCode } from "@/lib/referrals/cookie";
import { whatsappHref } from "@/lib/whatsapp";
import { usePaisRuta } from "@/lib/paises/cliente";
import { muestraPrecioDirecto } from "@/config/paises";
import { captureAndReadAttribution } from "@/lib/utm";

type Status = "idle" | "error" | "success";

export const TOPICS = [
  "Power BI",
  "Excel",
  "SQL Server",
  "Python",
  "Power Automate",
  "IA en Productividad",
  "Copilot",
  "Claude",
] as const;

const TOPIC_SLUG_MAP: Record<string, string> = {
  "Power BI": "power-bi",
  "SQL Server": "sql-server",
  Python: "python",
  Excel: "excel",
  "Power Automate": "power-automate",
  "IA en Productividad": "ia-productividad",
  Copilot: "copilot",
  Claude: "claude",
};

/**
 * Evento que dispara el configurador («Arma el programa») para
 * precargar temas y mensaje en este formulario sin recargar la página.
 */
export const EVENTO_PRESELECCION = "empresas:preseleccion";
export type DetallePreseleccion = { temas: string[]; mensaje?: string };

function topicToSlug(topic?: string): string | undefined {
  if (!topic) return undefined;
  return TOPIC_SLUG_MAP[topic] || getCourseBySlug(topic)?.slug || topic;
}

const WA = whatsappHref({
  page: "/empresas",
  intent: "empresas",
});

/**
 * `curso` y `nivel` ya no vienen del servidor: se leen de la URL al montar
 * (`?curso=...&nivel=...`), así /empresas se puede renderizar y cachear como
 * estática. Las props quedan como valor inicial opcional para otros usos.
 */
export function EmpresasContactForm({
  curso,
  nivel,
}: {
  curso?: string;
  nivel?: string;
}) {
  const presetProp = curso ? getCourseBySlug(curso)?.title : undefined;
  const [preset, setPreset] = useState<string | undefined>(presetProp);
  const [nivelPreset, setNivelPreset] = useState<string | undefined>(nivel);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [company, setCompany] = useState("");
  const [selected, setSelected] = useState<string[]>(presetProp ? [presetProp] : []);
  const [message, setMessage] = useState(nivel ? `Nos interesa el nivel ${nivel}.` : "");
  const [privacy, setPrivacy] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const previousPlan = useRef<DetallePreseleccion>({ temas: [] });
  const formLoadedAt = useRef(Date.now());
  const pais = usePaisRuta();
  const telefonoOpcional = muestraPrecioDirecto(pais);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    if (!curso) {
      const slug = params.get("curso")?.trim();
      const titulo = slug ? getCourseBySlug(slug)?.title : undefined;
      if (titulo) {
        setPreset(titulo);
        setSelected((prev) => (prev.includes(titulo) ? prev : [titulo, ...prev]));
      }
    }

    if (!nivel) {
      const valor = params.get("nivel")?.trim();
      if (valor) {
        setNivelPreset(valor);
        setMessage((prev) => (prev.trim() ? prev : `Nos interesa el nivel ${valor}.`));
      }
    }
  }, [curso, nivel]);

  useEffect(() => {
    const alPreseleccionar = (e: Event) => {
      const detalle = (e as CustomEvent<DetallePreseleccion>).detail;
      if (!detalle) return;
      const previous = previousPlan.current;
      previousPlan.current = detalle;
      setSelected((prev) => Array.from(new Set([
        ...prev.filter(topic => !previous.temas.includes(topic)),
        ...detalle.temas,
      ])));
      if (detalle.mensaje) {
        const mensaje = detalle.mensaje;
        setMessage((prev) => {
          if (previous.mensaje && prev.includes(previous.mensaje)) {
            return prev.replace(previous.mensaje, mensaje);
          }
          return [prev, mensaje].filter(Boolean).join("\n");
        });
      }
    };
    window.addEventListener(EVENTO_PRESELECCION, alPreseleccionar);
    return () => window.removeEventListener(EVENTO_PRESELECCION, alPreseleccionar);
  }, []);

  const toggleTopic = (topic: string) => {
    setSelected((prev) =>
      prev.includes(topic) ? prev.filter((x) => x !== topic) : [...prev, topic]
    );
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Escribe tu nombre.";
    if (!company.trim()) next.company = "Escribe el nombre de la empresa.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Escribe un email válido.";
    }
    const waDigits = whatsapp.replace(/\D/g, "");
    if (waDigits.length > 0 && waDigits.length < 7) {
      next.whatsapp = "Si ingresas WhatsApp, incluye al menos 7 dígitos.";
    }
    if (!privacy) next.privacy = "Debes aceptar la política de privacidad.";
    return next;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      setStatus("error");
      return;
    }

    const trap = honeypot.trim();
    if (trap && (trap.startsWith("http") || trap.length > 80 || /<script/i.test(trap))) {
      setStatus("success");
      return;
    }

    setSending(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim() || null,
          company: company.trim(),
          message: message.trim() || null,
          selectedCourses: selected,
          leadType: "asesoria_b2b",
          pais,
          ...captureAndReadAttribution(),
          referral_code: readBrowserReferralCode(),
          ...getAntiBotFields(formLoadedAt.current, ""),
        }),
      });

      let data: { error?: string } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error("No se pudo enviar. Intenta de nuevo.");
      }
      if (!res.ok) throw new Error(data.error || "Error al enviar");

      trackLeadSubmit("asesoria_b2b", "empresas_contact", topicToSlug(selected[0]), {
        form_name: "empresas_contact",
        country: pais,
      });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrors({
        form: err instanceof Error ? err.message : "Ocurrió un error. Intenta de nuevo.",
      });
    } finally {
      setSending(false);
    }
  };

  if (status === "success") {
    return (
      <div className="min-w-0 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-8 sm:px-8">
        <span className="inline-flex size-11 items-center justify-center rounded-lg bg-[#0B63C5] text-[#FFFFFF]">
          <Check size={20} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B63C5]">
          Cotización enviada
        </p>
        <h3 className="mt-2 text-xl font-bold tracking-tight text-[#111214]">
          Revisa tu email, {name.split(" ")[0] || "gracias"}.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#3F3F46]">
          Te enviamos una copia de tu cotización a{" "}
          <span className="font-semibold text-[#111214]">{email}</span>. Un asesor
          te contactará {telefonoOpcional ? "por correo" : "por WhatsApp"} con la propuesta: temas, formato y valor
          para {company || "tu empresa"}.
        </p>
        {!telefonoOpcional ? (
          <a
            href={WA}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-lg bg-[#111214] px-6 text-[14.5px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#27272A]"
          >
            Hablar ahora por WhatsApp
          </a>
        ) : null}
        <p className="mt-4 text-xs leading-relaxed text-[#52525B]">
          ¿No ves el correo? Revisa spam o promociones.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative min-w-0 w-full overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-5 sm:p-7"
      noValidate
    >
      {preset ? (
        <div className="mb-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#111214] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]">
            Para empresas · {preset}
            {nivelPreset ? ` · ${nivelPreset}` : ""}
          </span>
        </div>
      ) : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="empresas-website">Sitio web</label>
        <input
          id="empresas-website"
          name="_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          id="emp-name"
          label="Nombre"
          value={name}
          onChange={setName}
          error={errors.name}
          autoComplete="name"
        />
        <Field
          id="emp-company"
          label="Empresa"
          value={company}
          onChange={setCompany}
          error={errors.company}
          autoComplete="organization"
        />
        <Field
          id="emp-email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          error={errors.email}
          autoComplete="email"
        />
        <Field
          id="emp-whatsapp"
          label="WhatsApp"
          optional
          value={whatsapp}
          onChange={setWhatsapp}
          error={errors.whatsapp}
          autoComplete="tel"
          helper="Opcional: agrégalo solo si prefieres coordinación por WhatsApp."
        />
      </div>

      <fieldset className="mt-5 flex min-w-0 w-full flex-col gap-2">
        <legend className="text-sm font-semibold text-[#111214]">
          Temas{" "}
          <span className="font-normal text-[#52525B]">(opcional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...(preset ? [preset] : []), ...TOPICS])).map((topic) => {
            const on = selected.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                onClick={() => toggleTopic(topic)}
                aria-pressed={on}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214] ${
                  on
                    ? "border-[#111214] bg-[#111214] text-[#FFFFFF]"
                    : "border-[#D4D4D8] bg-[#FFFFFF] text-[#111214] hover:border-[#111214] hover:bg-[#F4F4F5]"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 flex min-w-0 flex-col gap-2">
        <label htmlFor="emp-message" className="text-sm font-semibold text-[#111214]">
          Qué necesita el equipo{" "}
          <span className="font-normal text-[#52525B]">(opcional)</span>
        </label>
        <textarea
          id="emp-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ej: área de control de gestión, 8 personas, hoy todo está en Excel."
          className="w-full rounded-lg border border-[#D4D4D8] bg-[#F8FAFC] px-3 py-3 text-base text-[#111214] placeholder:text-[#71717A]"
        />
      </div>

      <div className="mt-5 flex min-w-0 flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-[#111214]">
          <input
            type="checkbox"
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#111214]"
          />
          <span>
            Acepto la{" "}
            <Link href="/privacidad" className="font-medium underline underline-offset-2">
              política de privacidad
            </Link>{" "}
            y que ProgramBI me contacte sobre esta capacitación.
          </span>
        </label>
        {errors.privacy ? (
          <p role="alert" className="text-sm font-medium text-[#B91C1C]">
            {errors.privacy}
          </p>
        ) : null}
      </div>

      {errors.form ? (
        <p role="alert" className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm font-medium text-[#B91C1C]">
          {errors.form}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        data-analytics-event="click_cotizar_empresas"
        className="mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#111214] px-8 text-base font-semibold text-[#FFFFFF] transition-colors hover:bg-[#27272A] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {sending ? "Enviando…" : "Pedir una propuesta"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  helper,
  optional,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  helper?: string;
  optional?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[#111214]">
        {label}
        {optional ? <span className="font-normal text-[#52525B]"> (opcional)</span> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-lg border border-[#D4D4D8] bg-[#F8FAFC] px-3 text-base text-[#111214] placeholder:text-[#71717A]"
      />
      {helper ? <p className="text-xs text-[#52525B]">{helper}</p> : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-[#B91C1C]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
