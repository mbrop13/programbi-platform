"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, MessageCircle, Monitor, Users } from "lucide-react";
import { whatsappHref } from "@/lib/whatsapp";
import { trackCtaClick } from "@/lib/analytics/marketing";
import {
  EVENTO_PRESELECCION,
  TOPICS,
  type DetallePreseleccion,
} from "@/components/empresas/empresas-contact-form";

const TAMANOS = ["1 a 5", "6 a 15", "16 a 30", "Más de 30"] as const;
const MODALIDADES = [
  { value: "En vivo por Zoom", shortLabel: "Zoom en vivo" },
  { value: "Presencial", shortLabel: "Presencial" },
  { value: "Mixta", shortLabel: "Mixta" },
] as const;

type ModalidadValue = (typeof MODALIDADES)[number]["value"];

/** Grupos de temas balanceados para grilla simétrica de 2 columnas en móvil. */
const GRUPOS: { titulo: string; temas: (typeof TOPICS)[number][] }[] = [
  { titulo: "Datos y analítica", temas: ["Power BI", "Excel", "SQL Server", "Python"] },
  {
    titulo: "IA y automatización",
    temas: ["IA en Productividad", "Copilot", "ChatGPT", "Claude", "Gemini", "Power Automate"],
  },
];

function Chip({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-center text-[13px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214] sm:w-auto sm:justify-start sm:px-3.5 ${
        activo
          ? "border-[#111214] bg-[#111214] text-[#FFFFFF]"
          : "border-[#D4D4D8] bg-[#FFFFFF] text-[#111214] hover:border-[#111214] hover:bg-[#F4F4F5]"
      }`}
    >
      {activo ? <Check size={14} strokeWidth={2.6} className="shrink-0" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}

/**
 * Configurador del hero de /empresas: temas, tamaño del equipo y modalidad.
 * Optimizado para celular con grilla simétrica de 2 columnas y control
 * segmentado para modalidad.
 */
export function ArmaPrograma({ pagina = "/empresas" }: { pagina?: string }) {
  const [temas, setTemas] = useState<string[]>(["Power BI"]);
  const [tamano, setTamano] = useState<(typeof TAMANOS)[number]>("6 a 15");
  const [modalidad, setModalidad] = useState<ModalidadValue>("En vivo por Zoom");

  const alternar = (tema: string) =>
    setTemas((prev) => (prev.includes(tema) ? prev.filter((t) => t !== tema) : [...prev, tema]));

  const resumen = useMemo(() => {
    const listaTemas = temas.length > 0 ? temas.join(", ") : "por definir";
    return `Temas: ${listaTemas}. Equipo de ${tamano.toLowerCase()} personas. Modalidad: ${modalidad}.`;
  }, [temas, tamano, modalidad]);

  const hrefWa = whatsappHref({
    page: pagina,
    intent: "empresas",
    customText: `Hola, queremos una capacitación para la empresa. ${resumen}`,
  });

  const pedirPropuesta = () => {
    const detalle: DetallePreseleccion = { temas, mensaje: resumen };
    window.dispatchEvent(new CustomEvent(EVENTO_PRESELECCION, { detail: detalle }));
    trackCtaClick("Pedir propuesta (configurador)", "empresas_hero_configurador", {
      temas: temas.join("|"),
      tamano,
      modalidad,
    });
    document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-w-0 w-full overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4 shadow-[0_12px_32px_rgba(17,18,20,0.06)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3.5">
        <p className="text-[15.5px] font-bold tracking-tight text-[#111214]">
          Arma el programa de tu equipo
        </p>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0B63C5]">
          {temas.length === 1 ? "1 tema" : `${temas.length} temas`}
        </span>
      </div>

      <fieldset className="mt-4 min-w-0 w-full">
        <legend className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#52525B]">
          1 · ¿Qué necesita aprender tu equipo?
        </legend>
        <div className="mt-3 space-y-3.5">
          {GRUPOS.map((grupo) => (
            <div key={grupo.titulo} className="min-w-0">
              <p className="mb-1.5 text-[12px] font-semibold text-[#52525B]">{grupo.titulo}</p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {grupo.temas.map((tema) => (
                  <Chip key={tema} activo={temas.includes(tema)} onClick={() => alternar(tema)}>
                    {tema}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5 min-w-0 w-full">
        <legend className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#52525B]">
          <Users size={13} aria-hidden="true" /> 2 · Tamaño del equipo
        </legend>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TAMANOS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tamano === t}
              onClick={() => setTamano(t)}
              className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg border px-2.5 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214] ${
                tamano === t
                  ? "border-[#111214] bg-[#111214] text-[#FFFFFF]"
                  : "border-[#D4D4D8] bg-[#FFFFFF] text-[#111214] hover:border-[#111214] hover:bg-[#F4F4F5]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5 min-w-0 w-full">
        <legend className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#52525B]">
          <Monitor size={13} aria-hidden="true" /> 3 · Modalidad
        </legend>
        <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1">
          {MODALIDADES.map((m) => {
            const active = modalidad === m.value;
            return (
              <button
                key={m.value}
                type="button"
                aria-pressed={active}
                onClick={() => setModalidad(m.value)}
                className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg px-2 py-2 text-center text-[12.5px] leading-tight transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214] sm:text-[13px] ${
                  active
                    ? "bg-[#FFFFFF] font-bold text-[#111214] shadow-xs"
                    : "bg-transparent font-medium text-[#52525B] hover:text-[#111214]"
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] px-3.5 py-3 text-[13px] leading-relaxed text-[#3F3F46] sm:px-4 sm:text-[13.5px]">
        <span className="font-semibold text-[#111214]">Tu solicitud: </span>
        <span className="break-words">{resumen}</span>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={pedirPropuesta}
          disabled={temas.length === 0}
          className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B63C5] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#0952A5] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B63C5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Pedir propuesta con esto <ArrowRight size={16} aria-hidden="true" />
        </button>
        <a
          href={hrefWa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D8] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#111214] no-underline transition-colors hover:border-[#111214] hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214]"
        >
          <MessageCircle size={16} aria-hidden="true" /> WhatsApp
        </a>
      </div>
      <p className="mt-3 text-center text-[12px] text-[#52525B]">
        Respondemos con temas, fechas y valor. Sin compromiso.
      </p>
    </div>
  );
}
