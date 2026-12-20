import { getCourseCover } from "@/lib/data/course-videos";
/** Slim course rows for client nav (avoids shipping full syllabi in the navbar bundle). */
export type NavCourse = {
  slug: string;
  title: string;
  imageUrl: string;
  durationHours: number;
};

export const COURSE_FILTER_GROUPS = [
  { id: "herramientas" as const, label: "Herramientas", slugs: ["excel", "access", "sql-server", "power-bi", "python"] },
  {
    id: "especializacion" as const,
    label: "Especializaciones",
    slugs: ["analisis-de-datos", "analitica-mineria", "mercado-financiero"],
  },
  {
    id: "ia" as const,
    label: "IA",
    slugs: ["ia-productividad", "copilot", "claude", "power-automate", "machine-learning"],
  },
];

export const NAV_COURSE_GROUPS: { id: string; label: string; items: NavCourse[] }[] = [
  {
    id: "herramientas",
    label: "Herramientas",
    items: [
      { slug: "excel", title: "Excel", imageUrl: getCourseCover("excel"), durationHours: 20 },
      { slug: "access", title: "Microsoft Access", imageUrl: getCourseCover("access"), durationHours: 20 },
      { slug: "sql-server", title: "SQL Server", imageUrl: getCourseCover("sql-server"), durationHours: 20 },
      { slug: "power-bi", title: "Power BI", imageUrl: getCourseCover("power-bi"), durationHours: 20 },
      { slug: "python", title: "Python para Datos", imageUrl: getCourseCover("python"), durationHours: 20 },
    ],
  },
  {
    id: "especializacion",
    label: "Especializaciones",
    items: [
      {
        slug: "analisis-de-datos",
        title: "Análisis de Datos",
        imageUrl: getCourseCover("analisis-de-datos"),
        durationHours: 60,
      },
      {
        slug: "analitica-mineria",
        title: "Análisis de Datos para la Minería",
        imageUrl: getCourseCover("analitica-mineria"),
        durationHours: 20,
      },
      {
        slug: "mercado-financiero",
        title: "Curso para el mercado financiero con Python Power BI y SQL",
        imageUrl: getCourseCover("mercado-financiero"),
        durationHours: 30,
      },
    ],
  },
  {
    id: "ia",
    label: "IA",
    items: [
      {
        slug: "ia-productividad",
        title: "IA en Productividad",
        imageUrl: getCourseCover("ia-productividad"),
        durationHours: 20,
      },
      {
        slug: "copilot",
        title: "Copilot y Copilot Studio",
        imageUrl: getCourseCover("copilot"),
        durationHours: 20,
      },
      {
        slug: "claude",
        title: "Claude",
        imageUrl: getCourseCover("claude"),
        durationHours: 20,
      },
      {
        slug: "power-automate",
        title: "Power Automate & RPA",
        imageUrl: getCourseCover("power-automate"),
        durationHours: 20,
      },
      {
        slug: "machine-learning",
        title: "Machine Learning",
        imageUrl: getCourseCover("machine-learning"),
        durationHours: 20,
      },
    ],
  },
];
