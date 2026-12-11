import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONTENEDOR, EncabezadoSeccion } from "@/components/marketing/home/estilo";

/** En la home usa el contenedor común; en /cursos conserva el ancho del catálogo. */
const anchoDe = (contexto: "home" | "cursos") =>
  contexto === "home" ? CONTENEDOR : "mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8";

/**
 * Enlaces de entrada a las landings de nicho de la fase 5.
 *
 * Solo se montan en la versión chilena: las landings viven en la raíz y su
 * texto habla de Chile, así que no se enlazan desde /ar, /mx ni el resto de
 * los mercados. Los títulos y resúmenes salen del contenido real de cada
 * landing (`lib/data/landings-nicho.ts`, frente de landings de la fase 5).
 */
const OBJETIVOS = [
  {
    href: "/power-bi-para-finanzas",
    kicker: "Finanzas",
    title: "Analítica financiera con Power BI",
    text: "Presupuesto, margen y cierre de mes con un modelo que se actualiza solo.",
  },
  {
    href: "/power-bi-sql-server-python",
    kicker: "Ruta de datos",
    title: "Power BI, SQL Server y Python",
    text: "SQL para consultar, Power BI para modelar y Python para automatizar lo que se repite.",
  },
  {
    href: "/power-bi-mineria-chile",
    kicker: "Minería",
    title: "Power BI y análisis de datos para minería",
    text: "Reportes de turno, OEE y mantenimiento con los datos que ya existen en faena.",
  },
  {
    href: "/capacitacion-empresas",
    kicker: "Empresas",
    title: "Capacitación in-company para equipos",
    text: "Un programa cerrado, armado con los datos y los reportes que ya usa tu área.",
  },
] as const;

/**
 * Fichas que van primero en la home, con el anchor exacto por el que compiten:
 * «curso power bi» y «curso de análisis de datos». El resto de enlaces del
 * bloque se mantiene; estos solo se anteponen. En /cursos no hacen falta
 * porque el catálogo ya muestra esas dos fichas arriba.
 */
const CURSOS_PRINCIPALES = [
  { href: "/cursos/power-bi", title: "Curso de Power BI en vivo" },
  { href: "/cursos/analisis-de-datos", title: "Curso de análisis de datos" },
] as const;

type Contexto = "home" | "cursos";

/** Cuatro tarjetas de objetivo, para la home y el catálogo. */
export function ObjetivosCursos({ contexto = "home" }: { contexto?: Contexto }) {
  return (
    <section
      aria-labelledby="cursos-por-objetivo"
      className="cv-auto py-16 lg:py-24"
    >
      <div className={anchoDe(contexto)}>
        <EncabezadoSeccion
          etiqueta="Cursos por objetivo"
          id="cursos-por-objetivo"
          titulo={
            contexto === "cursos"
              ? "Elige por el problema que quieres resolver"
              : "No todos llegan por el mismo motivo"
          }
          bajada="Cuatro rutas armadas según lo que necesitas hacer en el trabajo, no según la herramienta de moda. Cada una enlaza a la ficha o al programa que corresponde."
        />

        {contexto === "home" ? (
          <nav
            aria-label="Cursos principales"
            className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2"
          >
            <span className="text-[13px] font-medium text-mute">Cursos principales</span>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink">
              {CURSOS_PRINCIPALES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 no-underline underline-offset-4 hover:underline"
                  >
                    {item.title}
                    <ArrowRight size={14} className="text-mute" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:gap-6">
          {OBJETIVOS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex h-full min-h-[200px] flex-col rounded-[28px] bg-hc-card p-6 no-underline transition-colors hover:bg-hc-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-7"
              >
                <span className="text-[13px] font-medium text-mute">{item.kicker}</span>
                <span className="mt-3 text-[22px] leading-[1.15] font-[540] tracking-[-0.02em] text-ink sm:text-2xl">
                  {item.title}
                </span>
                <span className="mt-2 max-w-[46ch] text-[14.5px] leading-[1.55] text-ink/70">{item.text}</span>
                {/* Solo el ícono: el texto del enlace se queda con el título de la ruta. */}
                <span className="mt-auto flex pt-6" aria-hidden>
                  <span className="grid size-9 place-items-center rounded-full bg-hc-bg text-ink transition-transform group-hover:translate-x-0.5">
                    <ArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Comparativas, glosario, FAQ y bolsa de trabajo. Son las páginas chilenas que
 * el índice de Google todavía no tiene: se enlazan con el nombre real de cada
 * una y con una línea de contexto, no como una lista de URLs.
 */
const RECURSOS = [
  {
    href: "/plantillas",
    title: "Plantillas gratuitas de Power BI y SQL",
    text: "8 datasets descargables con medidas DAX, 40 ejercicios SQL resueltos y notebook Python.",
  },
  {
    href: "/simulador-pl-300",
    title: "Simulador gratuito examen PL-300",
    text: "40 preguntas técnicas en español por dominio oficial, puntaje sobre 1000 y explicaciones.",
  },
  {
    href: "/herramientas/excel-a-dax",
    title: "Conversor de fórmulas Excel a DAX",
    text: "Traduce BUSCARV, SUMAR.SI, SI.ERROR y 25 fórmulas más de Excel a Power BI.",
  },
  {
    href: "/sueldos-analista-datos-chile",
    title: "Sueldos analista de datos en Chile",
    text: "Benchmark salarial referencial por rol y calculadora Bruto ↔ Líquido.",
  },
  {
    href: "/versus",
    title: "Comparativas de herramientas de datos",
    text: "Power BI vs Excel, SQL Server vs PostgreSQL y Python vs R, con criterio para elegir.",
  },
  {
    href: "/versus/programbi-vs-coderhouse-power-bi",
    title: "ProgramBI vs Coderhouse en Power BI",
    text: "Horas en vivo, precio por hora y certificado, con las fuentes y la fecha de revisión.",
  },
  {
    href: "/versus/ips-datax-vs-programbi",
    title: "IPS DATAX vs ProgramBI",
    text: "Curso grabado a tu ritmo o cohorte en vivo con horario y profesor.",
  },
  {
    href: "/cursos/machine-learning",
    title: "Curso de Machine Learning",
    text: "Regresión, clasificación y redes neuronales con Python, en nivel avanzado.",
  },
  {
    href: "/glosario",
    title: "Glosario de términos de datos",
    text: "SQL, DAX, Power BI y Machine Learning definidos para usar en una reunión.",
  },
  {
    href: "/preguntas-frecuentes",
    title: "Preguntas frecuentes",
    text: "Clases, grabaciones, certificados, cuotas y medios de pago por país.",
  },
  {
    href: "/cursos/sql-server",
    title: "Curso SQL Server en vivo",
    text: "Consultas SELECT, JOINs, GROUP BY y procedimientos almacenados en SQL Server, 20 horas por nivel.",
  },
  {
    href: "/cursos/python",
    title: "Curso Python para análisis de datos",
    text: "Pandas, limpieza, visualización y automatización de reportes en vivo desde cero, 20 horas por nivel.",
  },
  {
    href: "/curso-power-bi-vs-pack-adopcion",
    title: "Curso Power BI vs. pack de adopción",
    text: "Cuándo conviene formar al equipo con el curso y cuándo sumar implementación o pack in-company.",
  },
  {
    href: "/por-que-fallan-proyectos-power-bi",
    title: "Por qué fallan los proyectos de Power BI",
    text: "Causas reales por las que los tableros quedan sin uso y cómo evitarlas antes de implementar.",
  },
] as const;

/** Bloque de recursos. `contexto` cambia solo el encabezado. */
export function RecursosDatos({ contexto = "home" }: { contexto?: Contexto }) {
  return (
    <section
      aria-labelledby="recursos-datos"
      className="cv-auto py-16 lg:py-24"
    >
      <div className={anchoDe(contexto)}>
        <EncabezadoSeccion
          etiqueta="Para decidir con datos"
          id="recursos-datos"
          titulo={
            contexto === "cursos"
              ? "Compara, consulta y sigue con tu carrera"
              : "Plantillas, herramientas gratuitas y comparativas"
          }
          bajada="Recursos gratuitos para practicar con datasets reales, simular el PL-300, comparar herramientas o resolver dudas sobre el programa."
        />

        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {RECURSOS.map((item) => (
            <li key={item.href} className="border-t border-hc-line py-5">
              <Link href={item.href} className="group block no-underline">
                <span className="inline-flex items-start gap-1.5 text-[15px] font-semibold leading-snug text-ink underline-offset-4 group-hover:underline">
                  {item.title}
                  <ArrowRight
                    size={14}
                    className="mt-1 shrink-0 text-mute transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="mt-1 block max-w-[52ch] text-[13px] leading-snug text-mute">
                  {item.text}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
