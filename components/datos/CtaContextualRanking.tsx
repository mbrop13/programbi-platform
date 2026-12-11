"use client";

import Link from "@/components/datos/EnlaceNavegacionDatos";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { trackClickCtaDatos, trackCtaCursoClick } from "@/lib/analytics/marketing";
import type { PresetAreaContexto } from "@/lib/datos/presets";

const RECOMENDACION_POR_AREA: Record<
  PresetAreaContexto,
  {
    titulo: string;
    descripcion: string;
    cursoSlug: string;
    cursoHref: string;
    cursoNombre: string;
  }
> = {
  datos: {
    titulo: "¿Quieres entrar a roles de datos y tecnología sin estudiar 5 años?",
    descripcion:
      "Aprende Excel, SQL, Power BI y análisis aplicado con proyectos reales y acompañamiento docente en vivo.",
    cursoSlug: "analisis-de-datos",
    cursoHref: "/cursos/analisis-de-datos",
    cursoNombre: "Análisis de Datos",
  },
  finanzas: {
    titulo: "Convierte estos datos en decisiones de carrera y negocio",
    descripcion:
      "Domina modelamiento financiero, reportería gerencial y automatización en Excel y Power BI para potenciar tu perfil.",
    cursoSlug: "excel",
    cursoHref: "/cursos/excel",
    cursoNombre: "Excel Profesional",
  },
  ingenieria: {
    titulo: "Complementa tu carrera técnica o de ingeniería con analítica de datos",
    descripcion:
      "Las áreas mejor pagadas combinan dominio técnico con Power BI, SQL y Python para tomar decisiones operacionales.",
    cursoSlug: "power-bi",
    cursoHref: "/cursos/power-bi",
    cursoNombre: "Power BI",
  },
  salud: {
    titulo: "Diferénciate en gestión clínica y análisis de datos en salud",
    descripcion:
      "Aprende a construir indicadores de gestión, control presupuestario y tableros en Excel y Power BI.",
    cursoSlug: "power-bi",
    cursoHref: "/cursos/power-bi",
    cursoNombre: "Power BI",
  },
  educacion: {
    titulo: "Amplía tu campo laboral hacia gestión, analítica y reportería",
    descripcion:
      "Adquiere herramientas prácticas en Excel, SQL y visualización de datos aplicables en educación, ONG y empresas.",
    cursoSlug: "analisis-de-datos",
    cursoHref: "/cursos/analisis-de-datos",
    cursoNombre: "Análisis de Datos",
  },
  general: {
    titulo: "Desarrolla habilidades digitales demandadas en cualquier industria",
    descripcion:
      "Fórmate en análisis de datos con Excel, SQL y Power BI en clases en vivo y proyectos prácticos.",
    cursoSlug: "analisis-de-datos",
    cursoHref: "/cursos/analisis-de-datos",
    cursoNombre: "Análisis de Datos",
  },
};

export function CtaContextualRanking({
  areaContexto = "general",
  rankingSlug,
}: {
  areaContexto?: PresetAreaContexto;
  rankingSlug: string;
}) {
  const rec = RECOMENDACION_POR_AREA[areaContexto] ?? RECOMENDACION_POR_AREA.general;

  return (
    <aside
      aria-label="Formación recomendada"
      className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 sm:flex-row sm:items-center"
    >
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-800">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Ruta recomendada · {rec.cursoNombre}</span>
        </div>
        <p className="mt-1 text-base font-bold text-foreground">{rec.titulo}</p>
        <p className="mt-1 text-sm text-muted-foreground">{rec.descripcion}</p>
      </div>

      <Link
        href={rec.cursoHref}
        onClick={() => {
          trackCtaCursoClick({
            cta_location: "ranking_contextual",
            course_slug: rec.cursoSlug,
            ranking: rankingSlug,
          });
          trackClickCtaDatos({
            cta_type: "curso",
            cta_location: "ranking_contextual",
            course_slug: rec.cursoSlug,
            ranking: rankingSlug,
            href: rec.cursoHref,
          });
        }}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
      >
        Ver temario y precios
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}
