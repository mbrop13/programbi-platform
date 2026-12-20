import type { Metadata } from "next";
import Link from "next/link";
import GuiaCursoLateral from "@/components/guias/GuiaCursoLateral";
import {
  GuiaBreadcrumbs,
  GuiaEditorialNote,
  GuiaFaqList,
  GuiaReadingProgress,
  GuiaScope,
  GuiaVisualBadge,
} from "@/components/guias/GuiaEditorialPrimitives";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { textoCuotas } from "@/config/cuotas";
import { ISO_CHILE } from "@/config/paises";
import { miembroPorCurso } from "@/lib/data/equipo";
import { proximoInicioDeCurso } from "@/lib/guias/inicio";
import {
  ORG_ID,
  WEBSITE_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLdString,
  pageOg,
} from "@/lib/seo";
import { getPersonaJsonLd, idPersona } from "@/lib/seo/course-jsonld";
import { getActivePromotions } from "@/lib/supabase/comunidad-ai";

export const revalidate = 86400;

const path = "/guias/cursos-datos-en-vivo-vs-grabados";
const title = "Cursos de datos en vivo vs grabados: cuál elegir | ProgramBI";
const description =
  "Compara clases en vivo con profesor y cursos grabados para aprender Power BI, SQL, Excel o Python: dudas, ritmo, proyectos y forma de pago.";

const share = pageOg({
  title: "Cursos de datos en vivo vs grabados",
  description,
  path,
  kicker: "Guía comparativa de formatos",
  tags: ["En vivo", "Grabados", "Power BI", "SQL"],
  alt: title,
});

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(path) },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    type: "article",
    locale: "es_CL",
    siteName: "ProgramBI",
    images: share.images,
  },
  twitter: share.twitter,
  robots: { index: true, follow: true },
};

const COMPARATIVA = [
  {
    criterio: "Acompañamiento y dudas",
    enVivo: "Resuelves dudas en el momento con un profesor que revisa tu archivo o error en pantalla.",
    grabado: "Sueles depender de foros, comentarios o preguntas respondidas días después (o sin soporte).",
  },
  {
    criterio: "Ritmo y calendario",
    enVivo: "Fechas fijas por semana que ayudan a reservar tiempo y avanzar junto a un grupo.",
    grabado: "Totalmente a tu ritmo: puedes avanzar rápido en una semana o pausar meses.",
  },
  {
    criterio: "Continuidad y finalización",
    enVivo: "Tener horario y grupo sostiene la constancia cuando aparece carga laboral.",
    grabado: "Exige disciplina personal alta; es fácil acumular videos pendientes sin cerrar un proyecto.",
  },
  {
    criterio: "Práctica y proyectos",
    enVivo: "Ejercicios guiados en clase sobre casos y datos realistas de Latinoamérica.",
    grabado: "Ejercicios autónomos propios de cada plataforma; la revisión suele ser automática o nula.",
  },
  {
    criterio: "Flexibilidad y grabaciones",
    enVivo: "Si faltas a una sesión, las clases quedan grabadas en el campus virtual para repasar.",
    grabado: "Acceso inmediato en cualquier horario, ideal si tus turnos cambian todas las semanas.",
  },
  {
    criterio: "Forma de pago y prueba",
    enVivo: "En ProgramBI puedes pedir una clase gratis antes de inscribirte y pagar en cuotas sin interés.",
    grabado: "Suelen ofrecer suscripción mensual/anual o compra por curso individual según la plataforma.",
  },
  {
    criterio: "Certificado y comunidad",
    enVivo: "Certificado de aprobación ligado al curso y contacto directo con profesor y compañeros.",
    grabado: "Certificado de finalización o de asistencia según el proveedor y comunidad masiva.",
  },
  {
    criterio: "Actualización de contenido",
    enVivo: "El profesor ajusta ejemplos, pantallas y cambios recientes de la herramienta en cada cohorte.",
    grabado: "Puede tardar más en regrabarse cuando cambian menús de Power BI, Excel o SQL.",
  },
];

const FAQS = [
  {
    q: "¿Qué conviene si estoy aprendiendo Power BI o SQL desde cero?",
    a: "Si buscas destrabar errores rápidos (relaciones en modelo estrella, filtros DAX o JOINs en SQL), el formato en vivo suele acortar mucho la curva inicial porque alguien revisa tu caso al instante.",
  },
  {
    q: "¿Los cursos en vivo de ProgramBI incluyen grabaciones?",
    a: "Sí. Si no puedes asistir a una sesión en vivo o quieres repasar una fórmula, puedes revisar la clase y el material en el campus virtual.",
  },
  {
    q: "¿Cuándo tiene más sentido un curso grabado?",
    a: "Cuando tienes horarios muy irregulares, ya manejas la base de la herramienta y solo necesitas consultar un tema puntual o explorar a bajo compromiso antes de profundizar.",
  },
  {
    q: "¿Esta guía compara marcas como Platzi, Coursera o Udemy?",
    a: "No. Aquí comparamos formatos de aprendizaje de manera neutral. Si quieres comparar criterios específicos entre marcas, revisa las comparativas dedicadas en la sección Versus.",
  },
  {
    q: "¿Cómo puedo probar una clase en vivo antes de decidir?",
    a: "En ProgramBI ofrecemos una clase gratis para conocer la metodología, el nivel y el ritmo antes de inscribirte. Puedes solicitarla desde cada ficha de curso o por WhatsApp.",
  },
];

export default async function CursosEnVivoVsGrabadosPage() {
  const [inicio, promotions] = await Promise.all([
    proximoInicioDeCurso("analisis-de-datos"),
    getActivePromotions(),
  ]);
  const cuotas = textoCuotas(ISO_CHILE);
  const instructor = miembroPorCurso("analisis-de-datos");
  const canonical = absoluteUrl(path);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${canonical}#article`,
        headline:
          "Cursos de datos en vivo vs grabados: cuál te conviene según cómo aprendes",
        description,
        datePublished: "2026-12-20",
        dateModified: "2026-12-20",
        inLanguage: "es-CL",
        articleSection: "Guías comparativas",
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonical,
          isPartOf: { "@id": WEBSITE_ID },
          breadcrumb: { "@id": `${canonical}#breadcrumb` },
        },
        author: getPersonaJsonLd(instructor),
        reviewedBy: { "@id": idPersona(instructor.slug) },
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      breadcrumbJsonLd([
        { name: "Inicio", path: "/" },
        { name: "Guías", path: "/guias" },
        { name: "Cursos de datos en vivo vs grabados", path },
      ]),
    ],
  };

  return (
    <GuiaScope>
      <GuiaReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <article className="pb-24 pt-8 lg:pb-20 lg:pt-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="lg:grid lg:grid-cols-[336px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[376px_minmax(0,1fr)] xl:gap-14">
            {/* Contenido principal */}
            <div className="min-w-0 max-w-[900px] lg:col-start-2 lg:row-start-1">
              <header className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-6 shadow-[var(--g-card-shadow)] sm:p-8">
                <GuiaBreadcrumbs
                  items={[
                    { label: "Inicio", href: "/" },
                    { label: "Guías", href: "/guias" },
                    { label: "En vivo vs grabados" },
                  ]}
                />
                <h1 className="mt-4 text-[clamp(1.75rem,3vw,2.45rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--g-ink)]">
                  Cursos de datos en vivo vs grabados: cuál te conviene según cómo aprendes
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[var(--g-muted)] sm:text-base">
                  Una comparación directa por formato para decidir cómo aprender Power BI, SQL,
                  Excel o Python sin pagar por un método que no calza con tu rutina.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <GuiaVisualBadge tone="accent">Comparativa de formatos</GuiaVisualBadge>
                  <GuiaVisualBadge tone="neutral">6 min de lectura</GuiaVisualBadge>
                  <GuiaVisualBadge tone="neutral">Actualizado 20 dic 2026</GuiaVisualBadge>
                </div>
              </header>

              {/* Resumen breve en 30 segundos */}
              <GuiaEditorialNote label="En 30 segundos" tone="neutral">
                <p>
                  <strong>Elige un curso grabado</strong> (como los formatos de Platzi, Coursera o
                  Udemy) si tus horarios cambian cada semana, ya tienes base técnica y buscas
                  explorar temas puntuales por tu cuenta.{" "}
                  <strong>Elige clases en vivo con profesor</strong> si quieres resolver dudas en
                  el momento, sostener un calendario semanal y salir con práctica guiada en
                  proyectos reales.
                </p>
              </GuiaEditorialNote>

              {/* Tabla comparativa SSR */}
              <section aria-labelledby="tabla-formatos" className="mt-6">
                <h2
                  id="tabla-formatos"
                  className="text-xl font-bold tracking-tight text-[var(--g-ink)]"
                >
                  Tabla comparativa por formato
                </h2>
                <p className="mt-1.5 text-sm text-[var(--g-muted)]">
                  Criterios prácticos para evaluar ambos métodos sin comparar precios de terceros ni
                  atacar marcas.
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] shadow-[var(--g-card-shadow)]">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[var(--g-border)] hover:bg-transparent">
                        <TableHead className="w-[24%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Criterio
                        </TableHead>
                        <TableHead className="w-[38%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Clases en vivo con profesor
                        </TableHead>
                        <TableHead className="w-[38%] px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                          Cursos grabados (a tu ritmo)
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {COMPARATIVA.map((row) => (
                        <TableRow key={row.criterio} className="border-[var(--g-border)]">
                          <TableCell className="align-top px-4 py-3 text-xs font-semibold text-[var(--g-ink)]">
                            {row.criterio}
                          </TableCell>
                          <TableCell className="align-top px-4 py-3 text-xs leading-relaxed text-[var(--g-muted)]">
                            {row.enVivo}
                          </TableCell>
                          <TableCell className="align-top px-4 py-3 text-xs leading-relaxed text-[var(--g-muted)]">
                            {row.grabado}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <p className="mt-3 text-xs text-[var(--g-muted)]">
                  Nota: en ProgramBI ofrecemos <strong>clase gratis</strong>
                  {cuotas ? (
                    <>
                      {" "}
                      y pago en <strong>{cuotas}</strong>
                    </>
                  ) : null}
                  . El valor de cada programa se consulta en su respectivo temario y precios.
                </p>
              </section>

              {/* Secciones de decisión */}
              <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
                <section className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                  <h2 className="text-lg font-bold tracking-tight text-[var(--g-ink)]">
                    Elige cursos grabados si…
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--g-muted)]">
                    <li>• Trabajas por turnos rotativos y no puedes reservar dos bloques fijos.</li>
                    <li>• Ya sabes programar o modelar datos y solo buscas un truco específico.</li>
                    <li>• Prefieres pausar, acelerar videos y estudiar de madrugada o fin de semana.</li>
                    <li>• Quieres explorar varias áreas antes de comprometerte con un programa.</li>
                  </ul>
                  <p className="mt-3 text-xs text-[var(--g-subtle)]">
                    Ejemplos de este formato son plataformas de suscripción o catálogos bajo demanda
                    como Platzi, Coursera o Udemy.
                  </p>
                </section>

                <section className="rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                  <h2 className="text-lg font-bold tracking-tight text-[var(--g-ink)]">
                    Elige clases en vivo si…
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--g-muted)]">
                    <li>• Te cuesta sostener constancia cuando el curso no tiene fechas ni grupo.</li>
                    <li>• Quieres preguntar sobre tus propios errores de SQL, Excel o DAX en directo.</li>
                    <li>• Buscas aprender con casos de negocio cercanos a tu trabajo en LatAm.</li>
                    <li>• Valoras tener las sesiones grabadas en el campus para repasar después.</li>
                  </ul>
                </section>
              </div>

              <section className="mt-10 space-y-4">
                <h2 className="text-xl font-bold tracking-tight text-[var(--g-ink)]">
                  Cómo combinar ambos formatos
                </h2>
                <p className="text-sm leading-relaxed text-[var(--g-muted)]">
                  No es necesario elegir uno para toda la carrera. Un esquema común y efectivo es
                  usar clases en vivo para adquirir la base sólida, la estructura de proyectos y el
                  hábito semanal, y luego apoyarse en documentación oficial o cápsulas grabadas
                  cortas para resolver dudas muy puntuales en el trabajo diario.
                </p>

                <h2 className="pt-4 text-xl font-bold tracking-tight text-[var(--g-ink)]">
                  Preguntas para hacer antes de pagar un curso de datos
                </h2>
                <ul className="space-y-2 text-sm leading-relaxed text-[var(--g-muted)]">
                  <li>1. ¿Quién responde si me quedo trabado con un error en un ejercicio?</li>
                  <li>2. ¿Los ejercicios usan tablas realistas o solo ejemplos mínimos de tres filas?</li>
                  <li>3. ¿Qué pasa si falto a una clase por una reunión o cierre de mes?</li>
                  <li>4. ¿El temario se actualizó con los cambios recientes de Power BI, Excel o SQL?</li>
                  <li>5. ¿Puedo asistir a una clase gratis o revisar el temario completo antes de pagar?</li>
                </ul>
              </section>

              {/* Enlaces internos anticanibalización */}
              <section className="mt-10 rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-[var(--g-card-shadow)]">
                <h2 className="text-sm font-semibold text-[var(--g-ink)]">
                  Lecturas y recursos relacionados
                </h2>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <li>
                    <Link
                      href="/versus/alternativa-a-platzi-en-vivo"
                      className="font-medium text-[var(--g-accent)] underline underline-offset-4 hover:opacity-80"
                    >
                      Comparativa: Platzi o curso en vivo
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/versus"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Todas las comparativas de academias
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/guias/curso-online-vs-presencial-power-bi"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Online vs presencial en Power BI
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/cursos/power-bi"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Curso de Power BI
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/cursos/analisis-de-datos"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Curso de Análisis de Datos
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/herramientas/prueba-tecnica-datos"
                      className="font-medium text-[var(--g-ink)] underline underline-offset-4 hover:text-[var(--g-accent)]"
                    >
                      Prueba técnica de datos gratis
                    </Link>
                  </li>
                </ul>
              </section>

              <GuiaFaqList
                items={FAQS.map((f) => ({ question: f.q, answer: f.a }))}
                heading="Preguntas frecuentes"
                className="mt-10"
              />
            </div>

            {/* Lateral sticky existente */}
            <div className="mt-10 lg:col-start-1 lg:row-start-1 lg:mt-0">
              <GuiaCursoLateral
                iso={ISO_CHILE}
                course="analisis-de-datos"
                inicio={inicio}
                promotions={promotions}
                guiaSlug="cursos-datos-en-vivo-vs-grabados"
              />
            </div>
          </div>
        </div>
      </article>
    </GuiaScope>
  );
}
