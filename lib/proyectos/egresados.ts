/**
 * Catálogo tipado de proyectos públicos de ProgramBI (/proyectos y /proyectos/[slug]).
 *
 * REGLA DE DATOS: no inventes alumnos, nombres, fotos, LinkedIn ni métricas.
 * Para publicar el proyecto de un egresado real, agrega un objeto en `PROYECTOS`
 * siguiendo `docs/PROYECTOS.md` y solo cámbialo a `"publicado"` con autorización
 * por escrito.
 */

export const HERRAMIENTAS_PROYECTOS = [
  "Power BI",
  "SQL",
  "Python",
  "Excel",
  "Claude",
] as const;

export type HerramientaProyecto = (typeof HERRAMIENTAS_PROYECTOS)[number];
export type TipoAutorProyecto = "equipo-docente" | "egresado";
export type EstadoProyecto = "publicado" | "borrador";

export interface MetricaProyecto {
  etiqueta: string;
  valor: string;
  detalle?: string;
}

export interface ProyectoPortafolio {
  slug: string;
  titulo: string;
  resumen: string;
  problema: string;
  proceso: readonly string[];
  resultados: readonly MetricaProyecto[];
  herramientas: readonly HerramientaProyecto[];
  stack: readonly string[];
  imagenPreview: string;
  imagenAlt: string;
  atribucionImagen: string;
  tipoAutor: TipoAutorProyecto;
  etiquetaAutor: string;
  autorNombre: string;
  autorLinkedin?: string;
  repoUrl?: string;
  colabUrl?: string;
  dashboardUrl?: string;
  enlaceCatalogo?: {
    href: string;
    label: string;
  };
  fuenteDatos: {
    nombre: string;
    licencia: string;
    url?: string;
  };
  cursoRelacionado: {
    slug: string;
    nombre: string;
    href: string;
  };
  estado: EstadoProyecto;
  fecha: string;
}

export const PROYECTOS: readonly ProyectoPortafolio[] = [
  {
    slug: "ir-icl-ine-chile-python",
    titulo: "Análisis en Python del IR e ICL del INE Chile (Base 2023 = 100)",
    resumen:
      "Flujo reproducible sin R para calcular el Índice de Remuneraciones y el Índice de Costos Laborales de Chile, con exportaciones para Power BI, SQL/DuckDB y reporte interactivo.",
    problema:
      "El cálculo oficial del INE Chile se distribuye en R y exige instalar un entorno específico para auditar variaciones mensuales o cruzarlas en tableros de BI. Este proyecto resuelve el proceso completo en Python con validación numérica contra los tabulados oficiales.",
    proceso: [
      "Descarga automatizada con caché local inteligente de las bases públicas del INE (rectificadas y provisorias).",
      "Cálculo de indicadores ROHO y CLHT con muestra pareada (matched sample), media geométrica elemental y agregación Laspeyres con ponderadores EERCL 2021.",
      "Exportación de series limpias en CSV UTF-8 con BOM, Parquet y base DuckDB, junto con 5 consultas SQL analíticas y guía DAX para Power BI.",
      "Generación de gráficos editoriales a 300 DPI, reporte HTML autocontenido con Plotly y pruebas automáticas con pytest y GitHub Actions.",
    ],
    resultados: [
      {
        etiqueta: "Índice de Remuneraciones (oct 2026 P)",
        valor: "125,32",
        detalle: "+7,57% en 12 meses",
      },
      {
        etiqueta: "Índice de Costos Laborales (oct 2026 P)",
        valor: "127,16",
        detalle: "+8,37% en 12 meses",
      },
      {
        etiqueta: "Diferencia máx. vs INE",
        valor: "≤ 5e-11",
        detalle: "Validación automática contra tabulados oficiales",
      },
    ],
    herramientas: ["Python", "SQL", "Power BI", "Excel"],
    stack: ["pandas", "numpy", "DuckDB", "Plotly", "matplotlib", "openpyxl", "pytest"],
    imagenPreview: "/images/proyectos/ir-icl-ine-chile-preview.png",
    imagenAlt:
      "Gráfico editorial de la evolución mensual del Índice de Remuneraciones (IR) y del Índice de Costos Laborales (ICL) de Chile, base promedio anual 2023 = 100",
    atribucionImagen: "Fuente: INE Chile (CC BY-SA 4.0) · Gráfico generado en Python por ProgramBI.",
    tipoAutor: "equipo-docente",
    etiquetaAutor: "Proyecto de referencia ProgramBI (equipo docente)",
    autorNombre: "Equipo docente ProgramBI",
    repoUrl: "https://github.com/programbi/ine-chile-remuneraciones-python",
    colabUrl:
      "https://colab.research.google.com/github/programbi/ine-chile-remuneraciones-python/blob/main/notebooks/replica_ir_icl_ine.ipynb",
    enlaceCatalogo: {
      href: "/datos/codigo",
      label: "Ver en Código abierto",
    },
    fuenteDatos: {
      nombre: "INE Chile, IR-ICL base promedio anual 2023 = 100",
      licencia: "CC BY-SA 4.0",
      url: "https://www.ine.gob.cl/estadisticas/sociales/mercado-laboral/remuneraciones-y-costos-laborales",
    },
    cursoRelacionado: {
      slug: "analisis-de-datos",
      nombre: "Análisis de Datos (SQL, Power BI y Python)",
      href: "/cursos/analisis-de-datos",
    },
    estado: "publicado",
    fecha: "2026-12-20",
  },
];

export function proyectosPublicados(): ProyectoPortafolio[] {
  return PROYECTOS.filter((p) => p.estado === "publicado");
}

export function proyectoPorSlug(slug: string): ProyectoPortafolio | undefined {
  return proyectosPublicados().find((p) => p.slug === slug);
}

export function hayProyectosDeEgresados(): boolean {
  return proyectosPublicados().some((p) => p.tipoAutor === "egresado");
}
