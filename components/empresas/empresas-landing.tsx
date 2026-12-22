import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  Plus,
  ArrowUpRight,
  Calculator,
  Check,
  ChevronDown,
  ClipboardList,
  Database,
  Download,
  Linkedin,
  MessageCircle,
  Receipt,
  ShieldCheck,
  Video,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import catalog from "@/lib/data/empresas-catalogo.json";
import { levelsForView, offerHours } from "@/lib/data/course-views";
import s from "./Empresas.module.css";
import LogoSlider from "@/components/marketing/LogoSlider";
import AnalyticsPageEvent from "@/components/shared/AnalyticsPageEvent";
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

const FOLLETO = {
  href: "/folletos/programbi-empresas.pdf",
  download: true,
  "data-analytics-event": "click_folleto_empresas",
};

const INCLUDES = [
  {
    title: "En vivo, para el equipo",
    text: "El profesor guía a tu equipo en directo y resuelve dudas durante la práctica.",
  },
  {
    title: "Con sus datos reales",
    text: "Los ejercicios parten de las planillas, sistemas e indicadores que el área usa cada semana.",
  },
  {
    title: "Factura a la empresa",
    text: "Propuesta formal, orden de compra y reporte de asistencia por participante.",
  },
  {
    title: "Confidencialidad",
    text: "Podemos usar muestras anonimizadas o firmar un acuerdo de confidencialidad antes de empezar.",
  },
];

const ICONOS_INCLUDES: LucideIcon[] = [Video, Database, Receipt, ShieldCheck];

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
    text: "Conversamos de 20 a 30 minutos sobre el área, tamaño del grupo y qué necesitan resolver.",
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

const TOOLS = [
  {
    href: "/empresas/diagnostico",
    title: "Diagnóstico de madurez de datos",
    text: "Diez preguntas sobre fuentes, reportes y calidad de datos. Al final ves el nivel de madurez del equipo y qué conviene reforzar.",
    cta: "Hacer el diagnóstico",
  },
  {
    href: "/empresas/calculadora-capacitacion",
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

const CORPORATE_MENTORS = [...mentors].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 3);

type Market = { esUs: boolean; esEs: boolean };
type LocalLinks = { href: (path: string) => string };

export function EmpresasLanding({ paisNombre = "Chile", iso }: EmpresasLandingProps) {
  const esUs = iso === ISO_EMPRESAS_US;
  const esEs = iso === ISO_EMPRESAS_ES;
  const href = (destino: string) => ((esUs || esEs) && iso ? rutaLocal(iso, destino) : destino);
  const faqs = esUs ? FAQS_EMPRESAS_US : esEs ? FAQS_EMPRESAS_ES : undefined;

  return (
    <div className={s.page}>
      <AnalyticsPageEvent event="view_empresas" />
      <Hero paisNombre={paisNombre} esUs={esUs} esEs={esEs} />
      <LogoSlider className={s.clients} />
      <Topics esUs={esUs} esEs={esEs} href={href} />
      <section id="armar-programa" className={s.wash}>
        <div className={s.section}>
          <ArmaPrograma />
        </div>
      </section>
      {!esUs && <Verticals esEs={esEs} />}
      <How esEs={esEs} esUs={esUs} />
      <Mentors />
      <Tools href={href} />
      <section className={s.section}>
        <div className={s.split}>
          <div>
            <p className={s.label}>Preguntas frecuentes</p>
            <h2>
              Antes de <span>empezar.</span>
            </h2>
            <a href={WA} className={s.textLink} target="_blank" rel="noopener noreferrer">
              Consulta por WhatsApp <ArrowUpRight size={16} />
            </a>
          </div>
          <EmpresasFaq faqs={faqs} />
        </div>
      </section>
      <Contact esUs={esUs} esEs={esEs} />
    </div>
  );
}

function Hero({ paisNombre, esUs, esEs }: Market & { paisNombre: string }) {
  const hero = esUs ? HERO_EMPRESAS_US : esEs ? HERO_EMPRESAS_ES : null;
  return (
    <section data-business-hero="" className={s.hero}>
      <div className={s.copy}>
        <p className={s.label}>{hero?.kicker ?? `Capacitación corporativa · ${paisNombre}`}</p>
        {hero ? (
          <h1 className={s.localTitle}>{hero.titulo.replace("Power BI", "Power\u00a0BI")}</h1>
        ) : (
          <h1>
            Datos e IA <span>para empresas.</span>
          </h1>
        )}
        <p className={s.description}>
          {hero?.descripcion ??
            `${courses.length} cursos en vivo para que tu equipo analice datos, automatice tareas y aplique la IA en su trabajo diario.`}
        </p>
        <div className={s.actions}>
          <a href="#contacto" className={s.primary} data-analytics-event="click_cotizar_empresas">
            Pedir propuesta <ArrowRight size={18} aria-hidden />
          </a>
          <a {...FOLLETO} data-cta-id="empresas_hero" className={s.secondary}>
            <Download size={17} aria-hidden /> Descargar catálogo
          </a>
        </div>
        <div className={s.shortcuts}>
          <a href="#programas" className={s.textLink}>
            Explorar cursos <ArrowDown size={16} aria-hidden />
          </a>
          <a href="#armar-programa" className={s.textLink}>
            Armar programa <ArrowDown size={16} aria-hidden />
          </a>
        </div>
        {hero && <p className={s.note}>{hero.nota}</p>}
      </div>
      <picture className={s.waves}>
        <source media="(max-width: 760px)" srcSet="/images/empresas/movil.webp" />
        <Image
          src="/images/empresas/ondas.webp"
          alt=""
          width={2880}
          height={1280}
          loading="eager"
          fetchPriority="high"
          unoptimized
        />
      </picture>
    </section>
  );
}

const INDEX_NAMES: Record<string, string> = {
  "mercado-financiero": "Mercado financiero",
  python: "Python",
};

function Topics({ esUs, esEs, href }: Market & LocalLinks) {
  const areas = catalog.map((area) => ({
    ...area,
    rows: area.courses.flatMap(({ slug, example }) => {
      if ((esUs || esEs) && slug === "analitica-mineria") return [];
      const course = courses.find((c) => c.slug === slug);
      return course ? [{ course, example }] : [];
    }),
  }));
  const count = areas.reduce((sum, area) => sum + area.rows.length, 0);

  return (
    <section className={s.section} id="programas">
      <div className={s.split}>
        <div className={s.index}>
          <p className={s.label}>Índice de cursos</p>
          <h2>
            {count} cursos para <span>tu equipo.</span>
          </h2>
          <p className={s.helper}>
            Elige un área para comparar niveles, duración y ejemplos de trabajo.
          </p>
          <a href="#armar-programa" className={s.primary}>
            Armar programa <ArrowDown size={17} aria-hidden />
          </a>
        </div>
        <div className={s.catalog}>
          {areas.map(({ emblem, title, rows }) => (
            <details key={emblem}>
              <summary>
                <Image
                  src={`/images/empresas/${emblem}.webp`}
                  width={88}
                  height={88}
                  unoptimized
                  alt=""
                />
                <span>
                  <strong>{title}</strong>
                  <span>
                    {rows.map(({ course }) => INDEX_NAMES[course.slug] ?? course.title).join(" · ")}
                  </span>
                </span>
                <Plus size={22} aria-hidden />
              </summary>
              {rows.map(({ course, example }) => {
                const levels = levelsForView(course, "empresas");
                const names = levels.map(({ name }) =>
                  name === "Completo" ? "Curso completo" : name
                );
                return (
                  <Link
                    key={course.slug}
                    href={href(`/cursos/${course.slug}?para=empresas`)}
                    className={s.course}
                  >
                    <Image
                      src={course.imageUrl}
                      width={352}
                      height={198}
                      sizes="(max-width: 600px) 100px, 180px"
                      alt=""
                    />
                    <div>
                      <h3>
                        {course.title} <ArrowUpRight size={17} aria-hidden />
                      </h3>
                      <p>
                        {offerHours(course, "empresas")} h
                        {names.length > 0 && ` · ${names.join(" · ")}`}
                      </p>
                    </div>
                    <p>{example}</p>
                  </Link>
                );
              })}
            </details>
          ))}
          <Link className={s.textLink} href={href("/cursos")}>
            Ver cursos individuales <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Verticals({ esEs }: { esEs: boolean }) {
  const verticals = esEs ? VERTICALS_EMPRESAS_ES : VERTICALS;
  return (
    <section className={s.industry}>
      <div className={s.section}>
        <p className={s.label}>Casos prácticos</p>
        <h2>
          Proyectos para <span>tu industria.</span>
        </h2>
        <div className={s.three}>
          {verticals.map((v, i) => (
            <article key={v.sector}>
              <div className={s.art} aria-hidden>
                <svg viewBox="0 0 360 122" preserveAspectRatio="none">
                  {Array.from({ length: 24 }, (_, k) => (
                    <path
                      key={k}
                      d={
                        [
                          `M-5 ${92 + k * 2} L${94 + k * 2} ${14 + k * 3} l70 53 L${250 + k} ${23 + k * 3} L370 ${88 + k}`,
                          `M-5 ${65 + k * 3} C80 ${-78 + k * 6} 152 ${215 - k * 3} 240 ${64 + k} S340 ${26 + k * 5} 380 ${8 + k * 4}`,
                          `M-5 ${115 - k * 2} H${82 - k} V${90 - k * 2} H${155 - k} V${67 - k * 2} H${228 - k} V${43 - k * 1.65} H${301 - k} V${23 - k} H370`,
                        ][i]
                      }
                    />
                  ))}
                </svg>
              </div>
              <p>{v.sector}</p>
              <h3>{v.title}</h3>
              <ul>
                {v.deliverables.map((item) => (
                  <li key={item}>
                    <Check size={16} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <a href="#contacto" className={s.secondary} data-analytics-event="click_cotizar_empresas">
          Cuéntanos tu caso <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}

function How({ esUs, esEs }: Market) {
  const items = esUs ? INCLUDES_EMPRESAS_US : esEs ? INCLUDES_EMPRESAS_ES : INCLUDES;
  return (
    <section className={s.section}>
      <div className={s.split}>
        <div>
          <p className={s.label}>Cómo funciona</p>
          <h2>
            Un programa <span>a tu medida.</span>
          </h2>
          <ol className={s.steps}>
            {STEPS.map((step) => (
              <li key={step.n}>
                <span>{step.n}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <Image
            className={s.team}
            src="/images/equipo-empresas.webp"
            alt=""
            width={740}
            height={380}
            sizes="(max-width:850px) 94vw, 46vw"
          />
        </div>
      </div>
      <div className={s.includes}>
        {items.map(({ title, text }, i) => {
          const Icon = ICONOS_INCLUDES[i];
          return (
            <div key={title}>
              <Icon size={22} aria-hidden />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          );
        })}
      </div>
      <details className={s.comparison}>
        <summary>
          Comparar curso abierto y capacitación in-company <ChevronDown size={20} />
        </summary>
        {COMPARISON_ROWS.map((row) => (
          <div key={row.criterio}>
            <h3>{row.criterio}</h3>
            <p>
              <strong>Curso abierto</strong>
              {row.abierto}
            </p>
            <p>
              <strong>In-company</strong>
              {row.inCompany}
            </p>
          </div>
        ))}
      </details>
    </section>
  );
}

function Mentors() {
  return (
    <section className={s.wash}>
      <div className={s.section}>
        <div className={s.split}>
          <div className={s.index}>
            <p className={s.label}>Equipo docente</p>
            <h2>
              Aprende con quienes <span>trabajan con datos.</span>
            </h2>
            <Link className={s.textLink} href="/profesores">
              Conoce al equipo docente <ArrowUpRight size={16} />
            </Link>
          </div>
          <div>
            {CORPORATE_MENTORS.map((m) => (
              <article key={m.name} className={s.mentor}>
                {m.imageUrl && <Image src={m.imageUrl} alt="" width={150} height={150} />}
                <div>
                  <h3>{m.name}</h3>
                  <strong>{m.role}</strong>
                </div>
                {m.linkedinUrl && (
                  <a
                    href={m.linkedinUrl}
                    aria-label={`LinkedIn de ${m.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin size={18} />
                  </a>
                )}
                <p>{m.credentials.slice(0, 3).join(" ")}</p>
                <footer>
                  {m.yearsExperience} años de experiencia · {m.studentCount.toLocaleString("es-CL")}{" "}
                  alumnos
                </footer>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Tools({ href }: LocalLinks) {
  return (
    <section className={s.section}>
      <p className={s.label}>Recursos gratuitos</p>
      <h2>
        Prepara tu <span>propuesta interna.</span>
      </h2>
      <div className={s.resources}>
        <a {...FOLLETO} data-cta-id="empresas_recursos" className={s.brochure}>
          <div>
            <small>PDF · 9 páginas</small>
            <h3>Catálogo de cursos para empresas</h3>
            <p>
              Compara los {courses.length} cursos por nivel, duración y aplicación en el trabajo.
              Incluye ejemplos de clase y perfiles de los profesores.
            </p>
            <span>
              Descargar catálogo <Download size={17} aria-hidden />
            </span>
          </div>
          <Image
            src="/folletos/programbi-empresas.webp"
            width={510}
            height={720}
            unoptimized
            alt=""
          />
        </a>
        {TOOLS.map((tool, i) => (
          <Link key={tool.href} href={tool.href}>
            {i === 0 ? <ClipboardList size={26} /> : <Calculator size={26} />}
            <h3>{tool.title}</h3>
            <p>{tool.text}</p>
            <span>
              {tool.cta} <ArrowRight size={16} />
            </span>
          </Link>
        ))}
      </div>
      <nav className={s.links} aria-label="Más sobre programas para empresas">
        {[
          {
            href: "/implementacion-power-bi",
            label: "Implementación Power BI",
          },
          {
            href: "/migrar-excel-a-power-bi",
            label: "Migrar de Excel a Power BI",
          },
          { href: "/casos", label: "Testimonios de alumnos" },
          { href: "/capacitacion-empresas", label: "Programas in-company" },
          {
            href: "/curso-power-bi-vs-pack-adopcion",
            label: "Curso vs. pack de adopción",
          },
          {
            href: "/por-que-fallan-proyectos-power-bi",
            label: "Por qué fallan proyectos Power BI",
          },
          {
            href: "/casos/pronostico-demanda-stock",
            label: "Caso: pronóstico de demanda y stock",
          },
          {
            href: "/casos/dashboards-ventas-bi",
            label: "Caso: dashboards de ventas en BI",
          },
          { href: "/plantillas", label: "Plantillas Power BI y SQL" },
          { href: "/test-nivel", label: "Test de nivel SQL y Excel" },
        ].map((e) => (
          <Link href={href(e.href)} key={e.href}>
            {e.label} <ArrowUpRight size={14} />
          </Link>
        ))}
      </nav>
    </section>
  );
}

function Contact({ esUs, esEs }: Market) {
  return (
    <section id="contacto" className={s.wash}>
      <div className={s.section}>
        <div className={s.split}>
          <div className={s.contact}>
            <p className={s.label}>Solicita una propuesta</p>
            <h2>
              Hablemos de <span>tu equipo.</span>
            </h2>
            <p>
              Cuéntanos qué necesitan aprender y cuántas personas participarán. Te enviaremos una
              propuesta con el temario, las fechas y el valor.
            </p>
            <ul>
              <li>
                <Check size={17} /> Calendario adaptado a tu equipo
              </li>
              <li>
                <Check size={17} />{" "}
                {esUs
                  ? "Factura o recibo en USD"
                  : esEs
                    ? "Factura internacional en USD"
                    : "Factura electrónica y orden de compra"}
              </li>
              <li>
                <Check size={17} /> Reporte de asistencia por participante
              </li>
            </ul>
            <a href={WA} className={s.secondary} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} /> Hablar por WhatsApp
            </a>
          </div>
          <EmpresasContactForm />
        </div>
      </div>
    </section>
  );
}
