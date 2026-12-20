/**
 * Catálogo tipado del hub `/herramientas`.
 *
 * Para sumar una nueva herramienta en fases futuras, agrega un objeto a
 * `HERRAMIENTAS_CATALOGO`.
 */

export type HerramientaFiltro =
  | "Todos"
  | "Excel"
  | "Power BI"
  | "SQL"
  | "Datos"
  | "Empresas";

export const HERRAMIENTAS_FILTROS: readonly HerramientaFiltro[] = [
  "Todos",
  "Excel",
  "Power BI",
  "SQL",
  "Datos",
  "Empresas",
] as const;

export interface ToolItem {
  slug: string;
  category: string;
  tags: readonly Exclude<HerramientaFiltro, "Todos">[];
  title: string;
  description: string;
  href: string;
  cta: string;
  nueva?: boolean;
}

export const HERRAMIENTAS_CATALOGO: readonly ToolItem[] = [
  {
    slug: "traductor-excel-dax-sql",
    category: "Excel · DAX · SQL",
    tags: ["Excel", "Power BI", "SQL"],
    title: "Traductor de fórmulas Excel (español ↔ inglés) y formateador DAX/SQL",
    description:
      "Convierte BUSCARV en VLOOKUP y ajusta los separadores ; y , . Además ordena y formatea código DAX y consultas SQL.",
    href: "/herramientas/traductor-excel-dax-sql",
    cta: "Abrir traductor",
    nueva: true,
  },
  {
    slug: "generador-datasets",
    category: "Datos de práctica · LatAm",
    tags: ["Datos", "Excel", "Power BI", "SQL"],
    title: "Generador de datasets de LatAm",
    description:
      "Crea datos de práctica de ventas, ecommerce, RRHH, finanzas o inventario para Chile, México, Colombia, Perú o Argentina. Descarga en CSV o Excel.",
    href: "/herramientas/generador-datasets",
    cta: "Generar dataset",
    nueva: true,
  },
  {
    slug: "practicar-sql",
    category: "SQL · Sandbox interactivo",
    tags: ["SQL", "Datos"],
    title: "Práctica de SQL interactiva",
    description:
      "Escribe consultas SQL directo en tu navegador sobre una base comercial de 18.000 ventas y resuelve 18 retos con validación automática.",
    href: "/herramientas/practicar-sql",
    cta: "Practicar SQL",
    nueva: true,
  },
  {
    slug: "prueba-tecnica-datos",
    category: "Diagnóstico práctico",
    tags: ["Excel", "SQL", "Power BI", "Datos"],
    title: "Prueba técnica de Analista de Datos",
    description:
      "Resuelve 15 casos prácticos de Excel, SQL y Power BI y obtén tu diagnóstico por área con el curso recomendado para cerrar tu brecha.",
    href: "/herramientas/prueba-tecnica-datos",
    cta: "Hacer prueba",
    nueva: true,
  },
  {
    slug: "excel-a-dax",
    category: "Power BI · DAX",
    tags: ["Power BI", "Excel"],
    title: "Conversor de fórmulas Excel a DAX",
    description:
      "Traduce BUSCARV, SUMAR.SI.CONJUNTO, SI.ERROR y cálculos temporales de Excel a medidas DAX listas para copiar.",
    href: "/herramientas/excel-a-dax",
    cta: "Abrir conversor",
  },
  {
    slug: "simulador-pl-300",
    category: "Certificación Microsoft",
    tags: ["Power BI"],
    title: "Simulador de examen PL-300 Power BI",
    description:
      "Practica preguntas reales de certificación con puntaje, explicación paso a paso y foco por dominio.",
    href: "/simulador-pl-300",
    cta: "Practicar gratis",
  },
  {
    slug: "plantillas",
    category: "Descargables",
    tags: ["Excel", "Power BI", "SQL"],
    title: "Plantillas Excel, Power BI y SQL",
    description:
      "Archivos listos para trabajar dashboards, ejercicios DAX, control financiero y modelos de práctica.",
    href: "/plantillas",
    cta: "Ver plantillas",
  },
  {
    slug: "test-nivel",
    category: "Autodiagnóstico",
    tags: ["Excel", "Power BI", "SQL"],
    title: "Test de nivel (Power BI, SQL y Excel)",
    description:
      "Evalúa tu dominio actual en menos de cinco minutos y descubre por qué módulo te conviene partir.",
    href: "/test-nivel",
    cta: "Hacer test",
  },
  {
    slug: "sueldos-analista-datos-chile",
    category: "Mercado laboral",
    tags: ["Datos"],
    title: "Calculadora de sueldos de analista de datos",
    description:
      "Consulta rangos salariales líquidos reales en Chile según rol, experiencia y herramientas que manejas.",
    href: "/sueldos-analista-datos-chile",
    cta: "Calcular sueldo",
  },
  {
    slug: "calculadora-ipc",
    category: "Datos públicos · INE",
    tags: ["Datos"],
    title: "Calculadora de IPC e inflación Chile",
    description:
      "Reajusta sueldos, arriendos y contratos a pesos de hoy usando la serie mensual oficial del INE.",
    href: "/datos/inflacion",
    cta: "Calcular IPC",
  },
  {
    slug: "diagnostico-madurez",
    category: "Empresas · B2B",
    tags: ["Empresas"],
    title: "Diagnóstico de madurez de datos",
    description:
      "Mide en tres minutos el nivel de reporte, gobierno y automatización BI de tu equipo u organización.",
    href: "/empresas/diagnostico",
    cta: "Evaluar equipo",
  },
  {
    slug: "calculadora-capacitacion",
    category: "Empresas · ROI",
    tags: ["Empresas"],
    title: "Calculadora de capacitación para equipos",
    description:
      "Estima horas recuperadas al mes y retorno de capacitar a tu área en Power BI, Excel o SQL.",
    href: "/empresas/calculadora-capacitacion",
    cta: "Estimar ahorro",
  },
];
