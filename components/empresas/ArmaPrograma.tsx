"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  MessageCircle,
  ChevronRight,
  Bot,
  Database,
  GraduationCap,
  ChartNoAxesCombined,
  Workflow,
  Sheet,
} from "lucide-react";
import s from "./Empresas.module.css";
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

type Topic = (typeof TOPICS)[number];

const objetivos = [
  {
    title: "Automatizar reportes",
    icon: Sheet,
    tools: ["Excel", "Power BI"],
    result: "Consolida planillas y actualiza tus tableros sin copiar datos cada semana.",
  },
  {
    title: "Consultar bases de datos",
    icon: Database,
    tools: ["SQL Server", "Power BI"],
    result: "Consulta las bases de tu empresa y conecta los resultados a un tablero.",
  },
  {
    title: "Aplicar IA en el trabajo",
    icon: Bot,
    tools: ["Claude", "Copilot", "IA en Productividad"],
    result: "Aprende a analizar documentos y preparar informes cuidando los datos del equipo.",
  },
  {
    title: "Automatizar tareas",
    icon: Workflow,
    tools: ["Power Automate", "Python"],
    result: "Crea flujos para gestionar aprobaciones, correos y cargas de archivos.",
  },
  {
    title: "Analizar tendencias",
    icon: ChartNoAxesCombined,
    tools: ["Python", "SQL Server"],
    result: "Identifica patrones y compara segmentos a partir de tus datos históricos.",
  },
  {
    title: "Formar al equipo desde cero",
    icon: GraduationCap,
    tools: ["SQL Server", "Power BI", "Python"],
    result: "Recorre el proceso completo, desde la consulta de datos hasta su visualización.",
  },
] satisfies { title: string; icon: typeof Sheet; tools: Topic[]; result: string }[];

export function ArmaPrograma({ pagina = "/empresas" }: { pagina?: string }) {
  const [objetivo, setObjetivo] = useState(0);
  const [temas, setTemas] = useState<Topic[]>(objetivos[0].tools);
  const [tamano, setTamano] = useState<(typeof TAMANOS)[number]>("6 a 15");
  const [modalidad, setModalidad] = useState<ModalidadValue>("En vivo por Zoom");

  const alternar = (tema: Topic) =>
    setTemas((prev) => (prev.includes(tema) ? prev.filter((t) => t !== tema) : [...prev, tema]));

  const resumen = `Objetivo: ${objetivos[objetivo].title}. Temas: ${temas.join(", ") || "por definir"}. Equipo de ${tamano.toLowerCase()} personas. Modalidad: ${modalidad}.`;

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
    document
      .getElementById("contacto")
      ?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
  };

  return (
    <div className={s.split}>
      <div>
        <p className={s.label}>Arma tu programa</p>
        <h2>¿Qué quiere lograr <span>tu equipo?</span></h2>
        <p className={s.helper}>
          Elige un objetivo y te sugerimos los temas. Puedes cambiarlos antes de pedir la propuesta.
        </p>
        <div role="group" aria-label="Objetivo del equipo" className={s.goals}>
          {objetivos.map(({ title, icon: Icon, result, tools }, i) => (
            <button
              type="button"
              key={title}
              aria-pressed={objetivo === i}
              onClick={() => {
                if (objetivo !== i) {
                  setObjetivo(i);
                  setTemas(tools);
                }
              }}
            >
              <Icon size={20} aria-hidden />
              <span>
                {title}
                {objetivo === i && <small>{result}</small>}
              </span>
              <ChevronRight size={17} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <div className={s.builder}>
        <div>
          <h3>Tu programa</h3>
          <span aria-live="polite">{temas.length === 1 ? "1 tema" : `${temas.length} temas`}</span>
        </div>
        <fieldset>
          <legend>Temas de capacitación</legend>
          <div className={s.topics}>
            {TOPICS.map((t) => (
              <button key={t} type="button" aria-pressed={temas.includes(t)} onClick={() => alternar(t)}>
                {temas.includes(t) && <Check size={15} aria-hidden />}
                {t}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Participantes</legend>
          <div className={s.sizes}>
            {TAMANOS.map((t) => (
              <button type="button" key={t} aria-pressed={tamano === t} onClick={() => setTamano(t)}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Modalidad</legend>
          <div className={s.modes}>
            {MODALIDADES.map((m) => (
              <button
                type="button"
                key={m.value}
                aria-pressed={modalidad === m.value}
                onClick={() => setModalidad(m.value)}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={s.actions}>
          <button type="button" onClick={pedirPropuesta} disabled={!temas.length} className={s.primary}>
            Pedir propuesta <ArrowRight size={17} />
          </button>
          <a href={hrefWa} target="_blank" rel="noopener noreferrer" className={s.secondary}>
            <MessageCircle size={17} /> WhatsApp
          </a>
        </div>
        <p>
          {temas.length
            ? "Revisa tu selección en el formulario antes de enviarla."
            : "Selecciona al menos un tema para continuar."}
        </p>
      </div>
    </div>
  );
}
