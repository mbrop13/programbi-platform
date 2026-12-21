export interface CourseHeroVideoAsset {
  src: string;
  poster: string;
  durationLabel: string;
  durationSeconds: number;
  alt: string;
}

export const COURSE_HERO_VIDEOS: Record<string, CourseHeroVideoAsset> = {
  access: {
    src: "/videos/courses/access.mp4",
    poster: "/images/courses/videos/access-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Microsoft Access de ProgramBI",
  },
  "analisis-de-datos": {
    src: "/videos/courses/analisis-de-datos.mp4",
    poster: "/images/courses/videos/analisis-de-datos-poster.webp",
    durationLabel: "1:40",
    durationSeconds: 100,
    alt: "Presentación del programa en vivo de Análisis de Datos con SQL Server, Power BI y Python",
  },
  "analitica-mineria": {
    src: "/videos/courses/analitica-mineria.mp4",
    poster: "/images/courses/videos/analitica-mineria-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Análisis de Datos para la Minería de ProgramBI",
  },
  claude: {
    src: "/videos/courses/claude.mp4",
    poster: "/images/courses/videos/claude-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Claude de ProgramBI",
  },
  copilot: {
    src: "/videos/courses/copilot.mp4",
    poster: "/images/courses/videos/copilot-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Copilot y Copilot Studio de ProgramBI",
  },
  excel: {
    src: "/videos/courses/excel.mp4",
    poster: "/images/courses/videos/excel-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Excel de ProgramBI",
  },
  "ia-productividad": {
    src: "/videos/courses/ia-productividad.mp4",
    poster: "/images/courses/videos/ia-productividad-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de IA en Productividad de ProgramBI",
  },
  "machine-learning": {
    src: "/videos/courses/machine-learning.mp4",
    poster: "/images/courses/videos/machine-learning-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Machine Learning de ProgramBI",
  },
  "mercado-financiero": {
    src: "/videos/courses/mercado-financiero.mp4",
    poster: "/images/courses/videos/mercado-financiero-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo para el Mercado Financiero con Python, Power BI y SQL de ProgramBI",
  },
  "power-bi": {
    src: "/videos/courses/power-bi.mp4",
    poster: "/images/courses/videos/power-bi-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Power BI de ProgramBI",
  },
  "power-automate": {
    src: "/videos/courses/power-automate.mp4",
    poster: "/images/courses/videos/power-automate-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Power Automate & RPA de ProgramBI",
  },
  python: {
    src: "/videos/courses/python.mp4",
    poster: "/images/courses/videos/python-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de Python para Datos de ProgramBI",
  },
  "sql-server": {
    src: "/videos/courses/sql-server.mp4",
    poster: "/images/courses/videos/sql-server-poster.webp",
    durationLabel: "0:44",
    durationSeconds: 44,
    alt: "Presentación del curso en vivo de SQL Server de ProgramBI",
  },
};

export function getCourseHeroVideo(slug: string): CourseHeroVideoAsset | null {
  return COURSE_HERO_VIDEOS[slug] ?? null;
}

export function getCourseCover(slug: string, fallback = "/images/logo.png"): string {
  const current = slug === "analitica-financiera" ? "mercado-financiero" : slug;
  return getCourseHeroVideo(current === "copilot-studio" ? "copilot" : current)?.poster ?? fallback;
}
