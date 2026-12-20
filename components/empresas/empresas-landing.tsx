import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  Database,
  FileSpreadsheet,
  GraduationCap,
  LineChart,
  MessageCircle,
  Receipt,
  Target,
  Video,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import LogoSlider from "@/components/marketing/LogoSlider";
import AnalyticsPageEvent from "@/components/shared/AnalyticsPageEvent";
import CourseImage from "@/components/shared/CourseImage";
import { courses } from "@/lib/data/courses";
import { mentors } from "@/lib/data/mentors";
import { whatsappHref } from "@/lib/whatsapp";
import { EmpresasContactForm } from "./empresas-contact-form";
import { EmpresasFaq } from "./empresas-faq";
import { ArmaPrograma } from "./ArmaPrograma";
import { rutaLocal } from "@/lib/paises/rutas";
import {
  FAQS_EMPRESAS_US,
  HERO_EMPRESAS_US,
  INCLUDES_EMPRESAS_US,
  ISO_EMPRESAS_US,
} from "@/lib/data/empresas-us";
import {
  FAQS_EMPRESAS_ES,
  HERO_EMPRESAS_ES,
  INCLUDES_EMPRESAS_ES,
  ISO_EMPRESAS_ES,
  VERTICALS_EMPRESAS_ES,
} from "@/lib/data/empresas-es";

type EmpresasLandingProps = {
  /** Nombre del país de la ruta (/empresas es Chile; /pe/empresas, Perú). */
  paisNombre?: string;
  /** ISO de la ruta. Estados Unidos y España usan su propio texto y FAQs. */
  iso?: string;
};

const WA = whatsappHref({
  page: "/empresas",
  intent: "empresas",
});

const INCLUDES = [
  {
    title: "En vivo, para el equipo",
    text: "Sesiones con mentor en tiempo real. No es un video suelto ni un curso masivo.",
  },
  {
    title: "Con sus datos reales",
    text: "Ejercicios sobre las planillas, sistemas y KPIs que el área ya usa cada semana.",
  },
  {
    title: "Factura a la empresa",
    text: "Propuesta formal, orden de compra y reporte de asistencia por participante.",
  },
  {
    title: "Autonomía operativa",
    text: "El equipo sale armando tableros y consultas sin depender de un consultor externo.",
  },
];

const ICONOS_INCLUDES: LucideIcon[] = [Video, Database, Receipt, Target];

const COMPARISON_ROWS = [
  {
    criterio: "Datos y casos",
    abierto: "Datasets de práctica estándar del catálogo",
    inCompany: "Tablas, KPIs y planillas reales de tu empresa",
  },
  {
    criterio: "Ritmo y horario",
    abierto: "Fechas fijas de cohortes abiertas",
    inCompany: "Calendario y horario laboral acordado con el área",
  },
  {
    criterio: "Nivelación",
    abierto: "Grupo mixto de distintas industrias",
    inCompany: "Contenido ajustado al nivel y rol del equipo",
  },
  {
    criterio: "Documentación",
    abierto: "Inscripción y comprobante individual",
    inCompany: "Propuesta formal, factura corporativa y OC",
  },
  {
    criterio: "Seguimiento",
    abierto: "Certificado individual por aprobación",
    inCompany: "Certificados + reporte de asistencia para RRHH",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Nos cuentas el caso",
    text: "Conversamos 20 a 30 minutos sobre el área, tamaño del grupo y qué necesitan resolver.",
  },
  {
    n: "02",
    title: "Armamos el programa",
    text: "Recibes una propuesta formal con temario ajustado, nivel, calendario y valor.",
  },
  {
    n: "03",
    title: "Capacitamos en vivo",
    text: "El equipo practica sobre sus propios datos y queda con grabaciones, material y certificado.",
  },
];

const NECESIDADES: {
  icono: LucideIcon;
  problema: string;
  resultado: string;
  cursos: { slug: string; label: string }[];
}[] = [
  {
    icono: FileSpreadsheet,
    problema: "Los reportes se arman a mano en Excel cada semana",
    resultado: "Tableros que se actualizan solos y una sola versión de los números.",
    cursos: [
      { slug: "excel", label: "Excel" },
      { slug: "power-bi", label: "Power BI" },
    ],
  },
  {
    icono: Database,
    problema: "Los datos están en el ERP o en bases SQL y casi nadie los consulta",
    resultado: "El equipo saca sus propias consultas sin esperar a TI.",
    cursos: [
      { slug: "sql-server", label: "SQL Server" },
      { slug: "power-bi", label: "Power BI" },
    ],
  },
  {
    icono: Bot,
    problema: "Quieren usar IA en el trabajo, pero con criterio y cuidando los datos",
    resultado: "Uso diario de IA en correos, documentos, planillas y análisis.",
    cursos: [
      { slug: "ia-productividad", label: "IA en Productividad" },
      { slug: "copilot", label: "Copilot" },
      { slug: "claude", label: "Claude" },
    ],
  },
  {
    icono: Workflow,
    problema: "Tareas repetitivas consumen horas clave del equipo",
    resultado: "Flujos automáticos para aprobaciones, correos, archivos y cargas de datos.",
    cursos: [
      { slug: "power-automate", label: "Power Automate" },
      { slug: "python", label: "Python" },
    ],
  },
  {
    icono: LineChart,
    problema: "Necesitan análisis más profundo: tendencias, segmentos y proyecciones",
    resultado: "Análisis reproducibles en Python y modelos que el área entiende.",
    cursos: [
      { slug: "python", label: "Python" },
      { slug: "machine-learning", label: "Machine Learning" },
    ],
  },
  {
    icono: GraduationCap,
    problema: "Formar a un área completa en datos, desde cero",
    resultado: "Una ruta integrada con SQL, Power BI y Python para el mismo grupo.",
    cursos: [{ slug: "analisis-de-datos", label: "Análisis de Datos" }],
  },
];

const TOOLS = [
  {
    href: "/empresas/diagnostico",
    eyebrow: "Gratis · 2 minutos",
    title: "Diagnóstico de madurez de datos",
    text: "Diez preguntas sobre fuentes, reportes y calidad de datos. Al final ves el nivel de madurez del equipo y qué conviene reforzar.",
    cta: "Hacer el diagnóstico",
  },
  {
    href: "/empresas/calculadora-capacitacion",
    eyebrow: "Gratis · Cálculo en vivo",
    title: "Calculadora de ahorro por capacitación",
    text: "Estima cuántas horas al mes puede recuperar el equipo al automatizar reportes. Ajustas los supuestos y el cálculo se actualiza solo.",
    cta: "Calcular el ahorro",
  },
];

const VERTICALS = [
  {
    sector: "Minería y Operaciones",
    title: "Control de faena, flota y mantención",
    deliverables: [
      "Tableros de OEE, disponibilidad mecánica y cumplimiento de turnos.",
      "Seguimiento de órdenes de mantención, detenciones y consumo de insumos.",
      "Consolidación automatizada desde planillas de operación y bases SQL.",
    ],
  },
  {
    sector: "Finanzas y Control de Gestión",
    title: "Cierre mensual sin planillas manuales",
    deliverables: [
      "Reportes de presupuesto vs. real, márgenes por centro de costo y EERR.",
      "Flujo de caja proyectado, cuentas por cobrar y antigüedad de saldos.",
      "Modelos en Power Query y DAX replicables por el equipo contable.",
    ],
  },
  {
    sector: "Retail y Comercial",
    title: "Inventarios, rotación y margen por SKU",
    deliverables: [
      "Alertas de quiebres de stock, sobrestock y cobertura por tienda o bodega.",
      "Análisis de ventas por canal, vendedor, ticket promedio y margen neto.",
      "Segmentación de clientes y seguimiento de metas comerciales en vivo.",
    ],
  },
];

const EMPRESA_COURSES = [...courses].sort((a, b) => a.sortOrder - b.sortOrder);
const CORPORATE_MENTORS = [...mentors].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 3);

function cleanCopy(text: string): string {
  return text.replace(/\s*—\s*/g, " · ");
}

/** Encabezado de sección limpio: numeración + kicker azul + título + bajada. */
function Encabezado({
  numero,
  eyebrow,
  titulo,
  bajada,
}: {
  numero: string;
  eyebrow: string;
  titulo: string;
  bajada?: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2.5">
        <span className="font-mono text-[11px] font-bold text-[#0B63C5]">{numero}</span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B63C5]">
          {eyebrow}
        </span>
      </div>
      <h2 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-[#111214] sm:text-4xl">
        {titulo}
      </h2>
      {bajada ? (
        <p className="mt-3.5 text-base leading-relaxed text-[#3F3F46]">{bajada}</p>
      ) : null}
    </div>
  );
}

export function EmpresasLanding({ paisNombre = "Chile", iso }: EmpresasLandingProps) {
  const esUs = iso === ISO_EMPRESAS_US;
  const esEs = iso === ISO_EMPRESAS_ES;
  const href = (destino: string) => ((esUs || esEs) && iso ? rutaLocal(iso, destino) : destino);

  return (
    <div className="overflow-x-clip bg-[#F8FAFC] text-[#111214]">
      <AnalyticsPageEvent event="view_empresas" />
      <Hero paisNombre={paisNombre} esUs={esUs} esEs={esEs} href={href} />
      <div className="border-b border-[#E4E4E7] bg-[#FFFFFF]">
        <LogoSlider className="border-0 bg-transparent" />
      </div>
      <Necesidades href={href} />
      <Includes esUs={esUs} esEs={esEs} />
      <How />
      {!esUs && <Verticals esEs={esEs} />}
      <ClaustroDocente />
      <Topics esUs={esUs} esEs={esEs} href={href} />
      <Tools />
      <Faq esUs={esUs} esEs={esEs} />
      <Contact />
    </div>
  );
}

function Hero({
  paisNombre,
  esUs,
  esEs,
  href,
}: {
  paisNombre: string;
  esUs: boolean;
  esEs: boolean;
  href: (destino: string) => string;
}) {
  const hero = esUs ? HERO_EMPRESAS_US : esEs ? HERO_EMPRESAS_ES : null;
  const garantias = [
    "En vivo con mentor",
    "Con los datos de la empresa",
    "Factura electrónica y OC",
    "Certificado y asistencia",
  ];

  return (
    <section data-business-hero="" className="border-b border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:px-8 lg:py-18">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#0B63C5]">
            {hero ? hero.kicker : `Capacitación in-company · ${paisNombre}`}
          </p>

          <h1 className="mt-3 max-w-[22ch] break-words text-[clamp(1.9rem,5.4vw,3.25rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#111214]">
            {hero ? hero.titulo : "Capacita a tus equipos con profesionales en cursos aplicados al mundo laboral"}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3F3F46] sm:text-lg">
            {hero
              ? hero.descripcion
              : `Programas cerrados para empresas en ${paisNombre}: Power BI, Excel, SQL, Python, automatización e IA generativa. En vivo, con los datos de tu organización y factura corporativa.`}
          </p>

          <ul className="mt-6 grid max-w-xl grid-cols-1 border-t border-[#E4E4E7] sm:grid-cols-2">
            {garantias.map((g) => (
              <li
                key={g}
                className="flex items-center gap-2.5 border-b border-[#E4E4E7] py-2.5 pr-3 text-sm font-medium text-[#111214]"
              >
                <Check size={15} strokeWidth={2.6} className="shrink-0 text-[#0B63C5]" aria-hidden="true" />
                <span>{g}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href="#contacto"
              data-analytics-event="click_cotizar_empresas"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#111214] px-7 text-[15px] font-semibold text-[#FFFFFF] no-underline transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214]"
            >
              Pedir una propuesta
              <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
            </a>
            <a className="hidden" href="#armar-programa">Armar programa</a>
            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D8] bg-[#FFFFFF] px-6 text-[15px] font-semibold text-[#111214] no-underline transition-colors hover:border-[#111214] hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214]"
            >
              <MessageCircle size={16} aria-hidden="true" /> Hablar por WhatsApp
            </a>
          </div>

          <p className="mt-5 text-[13px] text-[#52525B]">
            No es un curso abierto individual. Es un programa cerrado adaptado a tu equipo.
            {hero ? ` ${hero.nota}` : ""}
          </p>
        </div>

        <div id="armar-programa" className="min-w-0 w-full">
          <ArmaPrograma />
        </div>
      </div>

      {/* Enlaces de profundidad SEO */}
      <nav
        aria-label="Más sobre programas para empresas"
        className="border-t border-[#E4E4E7] bg-[#F8FAFC]"
      >
        <ul className="scrollbar-hide mx-auto flex max-w-[1400px] gap-x-6 gap-y-1 overflow-x-auto px-4 py-2 text-[13px] sm:flex-wrap sm:px-6 lg:px-8">
          {[
            { href: "/implementacion-power-bi", label: "Implementación Power BI" },
            { href: "/migrar-excel-a-power-bi", label: "Migrar de Excel a Power BI" },
            { href: "/casos", label: "Testimonios de alumnos" },
            { href: "/capacitacion-empresas", label: "Programas in-company" },
            { href: "/curso-power-bi-vs-pack-adopcion", label: "Curso vs. pack de adopción" },
            { href: "/por-que-fallan-proyectos-power-bi", label: "Por qué fallan proyectos Power BI" },
          ].map((e) => (
            <li key={e.href} className="shrink-0">
              <Link
                href={href(e.href)}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#111214] no-underline underline-offset-4 hover:text-[#0B63C5] hover:underline"
              >
                {e.label} <ArrowRight size={12} aria-hidden="true" className="text-[#52525B]" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

function Necesidades({ href }: { href: (destino: string) => string }) {
  return (
    <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Encabezado
        numero="01"
        eyebrow="Por dónde empezar"
        titulo="¿Qué problema quiere resolver tu equipo?"
        bajada="Elige el escenario que más se parece al tuyo. Cada caso lleva al programa que lo resuelve; en la propuesta lo ajustamos al área y nivel del grupo."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {NECESIDADES.map((n, idx) => {
          const Icono = n.icono;
          return (
            <article
              key={n.problema}
              className="flex min-w-0 flex-col rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-bold text-[#0B63C5]">
                  0{idx + 1}
                </span>
                <Icono size={18} className="text-[#52525B]" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-[17.5px] font-bold leading-snug tracking-tight text-[#111214]">
                {n.problema}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3F3F46]">
                {n.resultado}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {n.cursos.map((c) => (
                  <Link
                    key={c.slug}
                    href={href(`/cursos/${c.slug}?para=empresas`)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D4D4D8] bg-[#F8FAFC] px-3.5 py-2 text-[13px] font-semibold text-[#111214] no-underline transition-colors hover:border-[#111214] hover:bg-[#F4F4F5]"
                  >
                    {c.label} <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Includes({ esUs, esEs }: { esUs: boolean; esEs: boolean }) {
  const items = esUs ? INCLUDES_EMPRESAS_US : esEs ? INCLUDES_EMPRESAS_ES : INCLUDES;
  return (
    <section className="border-y border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-start lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0">
          <Encabezado
            numero="02"
            eyebrow="Formato in-company"
            titulo="Capacitación corporativa, clara y directa"
            bajada="Formamos al equipo para que arme y mantenga sus propios reportes. Si también necesitan construir un tablero puntual, lo conversamos aparte."
          />

          <div className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2">
            {items.map((item, i) => {
              const Icono = ICONOS_INCLUDES[i % ICONOS_INCLUDES.length];
              return (
                <div key={item.title} className="min-w-0 border-t border-[#E4E4E7] pt-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F4F4F5] text-[#111214]">
                      <Icono size={16} aria-hidden="true" />
                    </span>
                    <h3 className="text-[15.5px] font-bold tracking-tight text-[#111214]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cuadro comparativo SEO (reflow completo en móvil) */}
        <div className="min-w-0 rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-5 sm:p-6">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B63C5]">
            Comparativa rápida
          </p>
          <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#111214]">
            Curso abierto vs. programa in-company
          </h3>
          <div className="mt-4 divide-y divide-[#E4E4E7] border-t border-[#E4E4E7]">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.criterio} className="py-3.5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525B]">
                  {row.criterio}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#3F3F46]">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52525B]">
                      Curso abierto
                    </span>
                    {row.abierto}
                  </div>
                  <div className="rounded-md border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-2 text-[13px] font-medium text-[#111214]">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0B63C5]">
                      In-company
                    </span>
                    {row.inCompany}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function How() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Encabezado
        numero="03"
        eyebrow="Cómo funciona"
        titulo="Tres pasos: diagnóstico, propuesta y clases en vivo"
      />
      <ol className="mt-10 grid gap-5 lg:grid-cols-3 lg:gap-6">
        {STEPS.map((step) => (
          <li key={step.n} className="min-w-0 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
            <span className="font-mono text-[28px] font-bold leading-none text-[#0B63C5]">
              {step.n}
            </span>
            <h3 className="mt-3 text-lg font-bold tracking-tight text-[#111214]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Verticals({ esEs }: { esEs: boolean }) {
  const verticals = esEs ? VERTICALS_EMPRESAS_ES : VERTICALS;
  return (
    <section className="border-y border-[#27272A] bg-[#09090B] text-[#FFFFFF]">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-bold text-[#60A5FA]">04</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
              Aplicado a tu industria
            </span>
          </div>
          <h2 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-[#FFFFFF] sm:text-4xl">
            Qué construyen los equipos según industria
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#D4D4D8]">
            Entregables concretos que tu equipo arma durante la capacitación sobre sus propias fuentes y reglas de negocio.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {verticals.map((v) => (
            <div
              key={v.sector}
              className="min-w-0 rounded-xl border border-white/15 bg-white/[0.04] p-6"
            >
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#60A5FA]">
                {v.sector}
              </p>
              <h3 className="mt-2.5 text-lg font-bold tracking-tight text-[#FFFFFF]">{v.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#E4E4E7]">
                {v.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-[#60A5FA]" strokeWidth={2.4} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClaustroDocente() {
  const lead = CORPORATE_MENTORS[0];
  const coMentors = CORPORATE_MENTORS.slice(1);

  return (
    <section className="border-b border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Encabezado
          numero="05"
          eyebrow="Claustro docente"
          titulo="Aprende con quienes lideran proyectos reales de datos"
          bajada="Profesores en ejercicio activo en banca, minería, retail, finanzas y consultoría analítica."
        />

        {lead ? (
          <article className="mt-8 grid min-w-0 gap-6 rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-5 sm:grid-cols-[120px_minmax(0,1fr)] sm:p-6">
            <div className="h-[144px] w-[120px] shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FFFFFF]">
              <img
                src={lead.imageUrl || "/images/mentors/manuel-oliva.webp"}
                alt={lead.name}
                width={120}
                height={144}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-xl font-bold tracking-tight text-[#111214]">{lead.name}</h3>
                  <span className="text-xs font-semibold text-[#0B63C5]">{lead.role}</span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#52525B]">
                  +{lead.yearsExperience} años · +{lead.studentCount.toLocaleString("es-CL")} alumnos
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#111214]">{lead.title}</p>
              {lead.founderBio ? (
                <p className="mt-2.5 text-sm leading-relaxed text-[#3F3F46]">
                  {cleanCopy(lead.founderBio)}
                </p>
              ) : null}
            </div>
          </article>
        ) : null}

        {coMentors.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {coMentors.map((mentor) => (
              <article
                key={mentor.name}
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="h-[88px] w-[72px] shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                    <img
                      src={mentor.imageUrl || "/images/logo.png"}
                      alt={mentor.name}
                      width={72}
                      height={88}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-[#111214]">{mentor.name}</h3>
                    <p className="text-xs font-semibold text-[#0B63C5]">{mentor.role}</p>
                    <p className="mt-1 font-mono text-xs text-[#52525B]">
                      +{mentor.yearsExperience} años · +{mentor.studentCount.toLocaleString("es-CL")} alumnos
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#3F3F46]">{mentor.title}</p>
                  </div>
                </div>
                {mentor.founderBio ? (
                  <p className="text-sm leading-relaxed text-[#3F3F46]">
                    {cleanCopy(mentor.founderBio)}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Topics({
  esUs,
  esEs,
  href,
}: {
  esUs: boolean;
  esEs: boolean;
  href: (destino: string) => string;
}) {
  const list =
    esUs || esEs
      ? EMPRESA_COURSES.filter((course) => course.slug !== "analitica-mineria")
      : EMPRESA_COURSES;

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Encabezado
          numero="06"
          eyebrow="Cursos para empresas"
          titulo="Los mismos cursos, en formato equipo"
          bajada="En vivo, con los datos de tu empresa y factura corporativa. Selecciona un programa para ver su ficha orientada a empresas."
        />
        <Link
          href={href("/cursos")}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#111214] no-underline underline-offset-4 hover:text-[#0B63C5] hover:underline"
        >
          ¿Buscas un cupo individual? Ir a /cursos <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((course) => (
          <Link
            key={course.slug}
            href={href(`/cursos/${course.slug}?para=empresas`)}
            className="group flex min-w-0 items-center gap-3.5 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-3 pr-4 no-underline transition-colors hover:border-[#111214]"
          >
            <div className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg bg-[#F4F4F5] sm:w-28">
              <CourseImage
                src={course.imageUrl}
                alt={course.title}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 80px, 112px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[15px] font-bold tracking-tight text-[#111214]">
                {course.title}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#3F3F46]">
                {course.shortDescription}
              </p>
            </div>
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="shrink-0 text-[#52525B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0B63C5]"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

function Tools() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Encabezado
          numero="07"
          eyebrow="Autoservicio"
          titulo="Herramientas gratuitas para justificar el proyecto"
        />
        <p className="max-w-sm text-sm leading-relaxed text-[#3F3F46]">
          Sin costo. Sirven para llegar a la conversación interna con números concretos, no con intuiciones.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex min-w-0 flex-col justify-between rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-6 no-underline transition-colors hover:border-[#111214]"
          >
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#0B63C5]">
                {tool.eyebrow}
              </p>
              <h3 className="mt-2.5 text-lg font-bold tracking-tight text-[#111214]">{tool.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">{tool.text}</p>
            </div>
            <span className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#111214]">
              {tool.cta}{" "}
              <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Faq({ esUs, esEs }: { esUs: boolean; esEs: boolean }) {
  const faqs = esUs ? FAQS_EMPRESAS_US : esEs ? FAQS_EMPRESAS_ES : undefined;
  return (
    <section className="border-y border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:px-8 lg:py-20">
        <div className="min-w-0">
          <Encabezado
            numero="08"
            eyebrow="Preguntas frecuentes"
            titulo="Dudas habituales sobre capacitación in-company"
          />
          <a
            href="#contacto"
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0B63C5] no-underline underline-offset-4 hover:underline"
          >
            ¿Otra duda? Escríbenos <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div className="min-w-0">
          <EmpresasFaq faqs={faqs} />
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contacto" className="scroll-mt-24 bg-[#F8FAFC]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0 lg:sticky lg:top-28">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-bold text-[#0B63C5]">09</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B63C5]">
              Solicitud de propuesta
            </span>
          </div>
          <h2 className="mt-2.5 max-w-[18ch] text-2xl font-bold leading-tight tracking-tight text-[#111214] sm:text-4xl">
            Cuéntanos del equipo. Te armamos una propuesta.
          </h2>
          <p className="mt-3.5 max-w-md text-base leading-relaxed text-[#3F3F46]">
            Respondemos con temas ajustados, formato, fechas sugeridas y valor. Sin un proceso largo.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm font-medium text-[#111214]">
            {[
              "Propuesta formal para capacitación in-company",
              "Factura electrónica y orden de compra",
              "WhatsApp directo +56 9 3540 9699",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check size={16} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#0B63C5]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 w-full">
          <EmpresasContactForm />
        </div>
      </div>
    </section>
  );
}
